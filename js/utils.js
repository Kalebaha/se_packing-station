import { HU_TYPE_MAP } from './config.js';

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
