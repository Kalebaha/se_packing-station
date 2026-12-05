import { HU_TYPE_MAP, VOLUME_HU_TYPE_ORDER } from './config.js';

export function formatToNumber(val) {
    const str = String(val ?? '').trim();
    if (!str || str === '-') return '-';
    return str.startsWith('000') ? str : `000${str}`;
}

export function formatHuTypeDims(typeObj) {
    if (!typeObj) return '';
    if (!typeObj.l && !typeObj.w && !typeObj.h) return 'вручну';
    return `${typeObj.l || '-'}×${typeObj.w || '-'}×${typeObj.h || '-'} мм`;
}

export function getHuBaseWeight(hu) {
    if (!hu) return 0;
    if (hu.baseWeight !== undefined && hu.baseWeight !== null && !isNaN(Number(hu.baseWeight))) {
        return Number(hu.baseWeight);
    }
    const typeDef = HU_TYPE_MAP.get(hu.type);
    return typeDef && typeDef.baseWeight !== undefined ? Number(typeDef.baseWeight) : 0;
}

export function findMasterItemByCode(code, masterLookup) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean || !masterLookup) return null;

    if (masterLookup.byEan?.has(clean)) {
        return { item: masterLookup.byEan.get(clean), matchedBy: 'EAN' };
    }
    if (masterLookup.byRef?.has(clean)) {
        return { item: masterLookup.byRef.get(clean), matchedBy: 'REF' };
    }

    // Пошук без провідних нулів (наприклад, 000000123456)
    const stripped = clean.replace(/^0+/, '');
    if (stripped) {
        if (masterLookup.byEan?.has(stripped)) {
            return { item: masterLookup.byEan.get(stripped), matchedBy: 'EAN' };
        }
        if (masterLookup.byRef?.has(stripped)) {
            return { item: masterLookup.byRef.get(stripped), matchedBy: 'REF' };
        }
    }

    return null;
}

export function resolveItemUnitWeightKg(reference, uom, masterLookup) {
    const ref = String(reference || '').trim().toUpperCase();
    const unit = String(uom || '').trim().toUpperCase();
    if (!ref || !masterLookup?.weightMap) return 0;

    if (unit && masterLookup.weightMap.has(`${ref}|${unit}`)) {
        return Number(masterLookup.weightMap.get(`${ref}|${unit}`)) || 0;
    }
    if (masterLookup.weightMap.has(ref)) {
        return Number(masterLookup.weightMap.get(ref)) || 0;
    }
    return 0;
}

export function calculateHuWeight(hu, allHus, masterLookup) {
    if (!hu) return { itemsWeight: 0, childrenWeight: 0, tareWeight: 0, totalWeight: 0, isManual: false };

    const itemsWeight = (hu.items || []).reduce((sum, it) => {
        const qty = Number(it.qty) || 0;
        const unitKg = resolveItemUnitWeightKg(it.reference, it.uom, masterLookup);
        return sum + qty * unitKg;
    }, 0);

    const children = (allHus || []).filter(c => String(c.parentId || '') === String(hu.id));
    const childrenWeight = children.reduce((sum, ch) => {
        const calc = calculateHuWeight(ch, allHus, masterLookup);
        return sum + calc.totalWeight;
    }, 0);

    const tareWeight = getHuBaseWeight(hu);
    const calculatedTotal = itemsWeight + childrenWeight + tareWeight;

    const hasManual = hu.manualWeight !== null && hu.manualWeight !== undefined && hu.manualWeight !== '' && !isNaN(Number(hu.manualWeight));
    const totalWeight = hasManual ? Number(hu.manualWeight) : calculatedTotal;

    return {
        itemsWeight,
        childrenWeight,
        tareWeight,
        calculatedTotal,
        totalWeight,
        isManual: hasManual
    };
}

export function calculateVolumeSummary(hus = []) {
    const counts = {};
    VOLUME_HU_TYPE_ORDER.forEach(t => { counts[t] = 0; });

    let totalAreaM2 = 0;
    let totalVolumeM3 = 0;

    hus.forEach(hu => {
        const typeId = String(hu.type || '').toUpperCase();
        if (counts[typeId] !== undefined) {
            counts[typeId] += 1;
        }
        const lMm = parseFloat(hu.length);
        const wMm = parseFloat(hu.width);
        const hMm = parseFloat(hu.height);

        if (!isNaN(lMm) && !isNaN(wMm) && lMm > 0 && wMm > 0) {
            totalAreaM2 += (lMm / 1000) * (wMm / 1000);
            if (!isNaN(hMm) && hMm > 0) {
                totalVolumeM3 += (lMm / 1000) * (wMm / 1000) * (hMm / 1000);
            }
        }
    });

    return {
        counts,
        totalAreaM2,
        totalVolumeM3
    };
}

export function buildMasterLookup(masterData = []) {
    const byEan = new Map();
    const byRef = new Map();
    const rowsByRef = new Map();
    const weightMap = new Map();
    const priorityByRef = new Map();

    const parseKg = (rawVal, rawUnit) => {
        if (rawVal === undefined || rawVal === null || rawVal === '') return 0;
        const num = parseFloat(String(rawVal).replace(/,/g, '.'));
        if (isNaN(num) || num <= 0) return 0;
        const unit = String(rawUnit || '').toUpperCase().trim();
        return (unit === 'G' || unit === 'GR') ? num / 1000 : num;
    };

    for (let i = 0; i < masterData.length; i++) {
        const item = masterData[i];
        const ean = String(item.EAN_Code || '').trim().toUpperCase();
        const ref = String(item.Reference || '').trim().toUpperCase();
        const uom = String(item.UoM || '').trim().toUpperCase();

        if (ean && !byEan.has(ean)) byEan.set(ean, item);
        if (ref) {
            if (!byRef.has(ref)) byRef.set(ref, item);
            let list = rowsByRef.get(ref);
            if (!list) {
                list = [];
                rowsByRef.set(ref, list);
            }
            list.push(item);

            const kg = parseKg(item.GrossWeight, item.WeightUnit);
            if (kg > 0) {
                if (uom) {
                    const exactKey = `${ref}|${uom}`;
                    if (!weightMap.has(exactKey)) weightMap.set(exactKey, kg);
                }
                const priority = (uom === 'PCE' || uom === 'EA') ? 2 : 1;
                if (priority > (priorityByRef.get(ref) || 0)) {
                    priorityByRef.set(ref, priority);
                    weightMap.set(ref, kg);
                }
            }
        }
    }

    return { byEan, byRef, rowsByRef, weightMap };
}

function getColValue(row, keys) {
    for (const k of keys) {
        if (row[k] !== undefined && row[k] !== '') return row[k];
    }
    const rowEntries = Object.entries(row);
    for (const k of keys) {
        const target = k.trim().toLowerCase().replace(/[\s.]+/g, '');
        const found = rowEntries.find(([colName, val]) => {
            const cleanCol = colName.trim().toLowerCase().replace(/[\s.]+/g, '');
            return cleanCol === target && val !== undefined && val !== '';
        });
        if (found) return found[1];
    }
    return undefined;
}

function normalizePofl(val) {
    return String(val ?? '')
        .replace(/[\u200B-\u200D\uFEFF\s]+/g, '')
        .toUpperCase()
        .replace(/^З/, 'Z');
}

function extractPoflValue(row) {
    const explicit = getColValue(row, [
        'Pofl.', 'Pofl', 'POFL',
        'Prfl.', 'Prfl', 'PRFL',
        'Prof.', 'Prof', 'Profile',
        'Serial Profile', 'SerNP', 'SERNP', 'Serial'
    ]);
    if (explicit !== undefined) {
        return normalizePofl(explicit);
    }
    for (const val of Object.values(row)) {
        if (normalizePofl(val) === 'Z001') {
            return 'Z001';
        }
    }
    return '';
}

export function parseMasterExcelRows(rows = []) {
    const firstRow = rows[0] || {};
    const hasMaterialCol = getColValue(firstRow, ['Reference', 'Material']) !== undefined;
    const hasEanCol = getColValue(firstRow, ['EAN_Code', 'EAN/UPC', 'EAN']) !== undefined;

    if (rows.length > 0 && !hasMaterialCol && !hasEanCol) {
        throw new Error('Неправильний формат Master Data. Потрібні колонки Material та EAN/UPC.');
    }

    return rows.map(d => ({
        Reference: String(getColValue(d, ['Reference', 'Material']) || '').trim(),
        EAN_Code: String(getColValue(d, ['EAN_Code', 'EAN/UPC', 'EAN']) || '').trim(),
        Description: String(getColValue(d, ['Description', 'Material Description']) || ''),
        UoM: String(getColValue(d, ['Alternative Unit of Measure', 'UoM', 'BUn']) || '').trim(),
        GrossWeight: getColValue(d, ['Gross Weight', 'GrossWeight']) ?? 0,
        WeightUnit: String(getColValue(d, ['Weight Unit', 'WeightUnit']) || '').trim()
    })).filter(r => r.Reference || r.EAN_Code);
}

export function parseTasksExcelRows(rows = []) {
    const firstRow = rows[0] || {};
    if (rows.length > 0 && getColValue(firstRow, ['Material', 'Reference']) === undefined) {
        throw new Error('Неправильний формат завдань. Потрібні колонки Material або Reference.');
    }

    const raw = rows.map(d => {
        const rawQtyVal = getColValue(d, ['Srce tgt qty', 'Source target qty', 'Planned_Qty', 'Target qty']) ?? 0;
        const parsedQty = typeof rawQtyVal === 'number'
            ? rawQtyVal
            : (parseFloat(String(rawQtyVal).replace(/\s+/g, '').replace(',', '.')) || 0);
        const poflVal = extractPoflValue(d);

        return {
            Material: String(getColValue(d, ['Material', 'Reference']) || '').trim(),
            Qty: parsedQty,
            BUn: String(getColValue(d, ['BUn', 'Base Unit of Measure', 'UoM', 'Unit']) || '').trim(),
            StorageType: String(getColValue(d, ['Typ', 'Source Storage Type', 'Storage_Type']) || '-').trim() || '-',
            StorageBin: String(getColValue(d, ['Source Bin', 'Source Storage Bin', 'Storage_Bin']) || '-').trim() || '-',
            ShipmentNumber: String(getColValue(d, ['Shipment', 'Shipment Number', 'Shipment_Number']) || '-').trim() || '-',
            ToNumber: formatToNumber(getColValue(d, ['TO Number', 'TO', 'TO_Number'])),
            Delivery: String(getColValue(d, ['Delivery', 'Delivery Number', 'Delivery_No']) || '-').trim() || '-',
            Pofl: poflVal
        };
    }).filter(d => d.Material);

    const taskMap = {};
    raw.forEach(r => {
        if (!taskMap[r.Material]) {
            taskMap[r.Material] = {
                Reference: r.Material,
                Planned_Qty: 0,
                Packed_Qty: 0,
                BUn: '',
                BUnList: [],
                Delivery_No: '',
                TO_No: '',
                Shipment_No: '',
                Deliveries: [],
                ToNumbers: [],
                ShipmentNumbers: [],
                StorageType: r.StorageType,
                StorageBin: r.StorageBin,
                Pofl: r.Pofl,
                requiresSn: false,
                discrepancy_fixed: false
            };
        }
        taskMap[r.Material].Planned_Qty += r.Qty;
        if (r.Pofl === 'Z001') {
            taskMap[r.Material].requiresSn = true;
            taskMap[r.Material].Pofl = 'Z001';
        }
        if (r.BUn && !taskMap[r.Material].BUnList.includes(r.BUn)) {
            taskMap[r.Material].BUnList.push(r.BUn);
        }
        if (r.Delivery && r.Delivery !== '-' && !taskMap[r.Material].Deliveries.includes(r.Delivery)) {
            taskMap[r.Material].Deliveries.push(r.Delivery);
        }
        if (r.ToNumber && r.ToNumber !== '-' && !taskMap[r.Material].ToNumbers.includes(r.ToNumber)) {
            taskMap[r.Material].ToNumbers.push(r.ToNumber);
        }
        if (r.ShipmentNumber && r.ShipmentNumber !== '-' && !taskMap[r.Material].ShipmentNumbers.includes(r.ShipmentNumber)) {
            taskMap[r.Material].ShipmentNumbers.push(r.ShipmentNumber);
        }
    });

    const processedTasks = Object.values(taskMap).map(t => ({
        ...t,
        BUn: t.BUnList.join('/'),
        Delivery_No: t.Deliveries.join(', '),
        TO_No: t.ToNumbers.join(', '),
        Shipment_No: t.ShipmentNumbers.join(', ')
    }));

    return { raw, processedTasks };
}

export function rebuildRawTasksFromSavedTasks(savedTasks = []) {
    const result = [];
    savedTasks.forEach(t => {
        const ref = String(t.Reference || '').trim();
        if (!ref) return;
        const pofl = (t.requiresSn || String(t.Pofl || '').toUpperCase() === 'Z001') ? 'Z001' : '';
        const disFlag = t.Discrepancy === true || String(t.Discrepancy).toUpperCase() === 'TRUE' || !!t.discrepancy_fixed;

        result.push({
            Material: ref,
            Qty: Number(t.Planned_Qty) || 0,
            BUn: t.BUn || '',
            StorageType: t.StorageType || '-',
            StorageBin: t.StorageBin || '-',
            ShipmentNumber: t.Shipment_No || '-',
            ToNumber: t.TO_No || '-',
            Delivery: t.Delivery_No || '-',
            Pofl: pofl
        });

        t.discrepancy_fixed = disFlag;
        t.requiresSn = pofl === 'Z001';
        t.Planned_Qty = Number(t.Planned_Qty) || 0;
        t.Packed_Qty = Number(t.Packed_Qty) || 0;
    });
    return result;
}
