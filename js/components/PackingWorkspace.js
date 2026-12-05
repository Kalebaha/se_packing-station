import { HU_TYPES, HU_TYPE_MAP } from '../config.js';
import { formatHuTypeDims, calculateHuWeight } from '../utils.js';

const h = React.createElement;

export function PackingWorkspace({
    activeSession,
    hus,
    allHus,
    selectedHuId,
    onSelectHuId,
    huTypeInput,
    onHuTypeInputChange,
    huLengthInput,
    onHuLengthInputChange,
    huWidthInput,
    onHuWidthInputChange,
    huHeightInput,
    onHuHeightInputChange,
    huBaseWeightInput,
    onHuBaseWeightInputChange,
    huParentInput,
    onHuParentInputChange,
    onCreateHu,
    onUpdateHuParent,
    onUpdateHuManualWeight,
    onDeleteHu,
    onRemoveItemFromHu,
    scanInput,
    onScanInputChange,
    scanInputRef,
    scanQtyInput,
    onScanQtyInputChange,
    autoEnterScan,
    onAutoEnterScanChange,
    onProcessScan,
    masterLookup,
    disabled
}) {
    const selectedHu = React.useMemo(
        () => allHus.find(u => String(u.id) === String(selectedHuId)) || null,
        [allHus, selectedHuId]
    );

    const [manualWeightDraft, setManualWeightDraft] = React.useState('');

    React.useEffect(() => {
        if (!selectedHu) {
            setManualWeightDraft('');
            return;
        }
        const calc = calculateHuWeight(selectedHu, allHus, masterLookup);
        setManualWeightDraft(
            selectedHu.manualWeight !== null && selectedHu.manualWeight !== undefined && selectedHu.manualWeight !== ''
                ? String(selectedHu.manualWeight)
                : (calc.totalWeight > 0 ? calc.totalWeight.toFixed(3) : '')
        );
    }, [selectedHu, allHus, masterLookup]);

    const availableParents = React.useMemo(
        () => allHus.filter(u => String(u.id) !== String(selectedHuId)),
        [allHus, selectedHuId]
    );

    if (!activeSession) {
        return h(
            'div',
            { className: 'bg-white border border-slate-200 rounded-md p-6 flex flex-col items-center justify-center text-center text-slate-400 h-full space-y-2' },
            h('i', { className: 'fa-solid fa-folder-plus text-4xl text-sky-400 opacity-60' }),
            h('div', { className: 'font-bold text-slate-700 text-sm' }, 'Оберіть або створіть сесію пакування'),
            h('div', { className: 'text-xs max-w-sm' }, 'Натисніть «Сесії та Дані» у верхньому меню, щоб створити нову відправку або відкрити існуючу з Google Sheets.')
        );
    }

    const selectedWeight = selectedHu ? calculateHuWeight(selectedHu, allHus, masterLookup) : null;
    const childHus = selectedHu ? allHus.filter(u => String(u.parentId || '') === String(selectedHu.id)) : [];

    return h(
        'div',
        { className: 'flex flex-col gap-2.5 h-full min-h-0' },

        // 1. Блок створення HU
        h(
            'div',
            { className: 'bg-white border border-slate-200 rounded-md p-3 shadow-2xs space-y-2.5 shrink-0' },
            h(
                'div',
                { className: 'flex items-center justify-between flex-wrap gap-2' },
                h(
                    'div',
                    { className: 'flex items-center gap-1.5 font-bold text-slate-700 text-xs' },
                    h('i', { className: 'fa-solid fa-cube text-blue-600' }),
                    h('span', null, 'Створення Handling Unit (HU)'),
                    h('span', { className: 'text-[10px] font-normal text-slate-400' }, '(Швидкий виклик: F8 + Enter)')
                ),
                h(
                    'button',
                    {
                        type: 'button',
                        disabled: disabled,
                        onClick: onCreateHu,
                        className: 'h-8 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-3.5 rounded text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs'
                    },
                    h('i', { className: 'fa-solid fa-plus-circle' }),
                    'Створити HU'
                )
            ),
            h(
                'div',
                { className: 'grid grid-cols-2 sm:grid-cols-6 gap-2' },
                h(
                    'div',
                    { className: 'col-span-2 sm:col-span-2' },
                    h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-0.5' }, 'Тип тари'),
                    h(
                        'select',
                        {
                            value: huTypeInput,
                            onChange: e => onHuTypeInputChange(e.target.value),
                            disabled: disabled,
                            className: 'w-full h-8 border border-slate-300 rounded px-2 text-xs font-semibold bg-slate-50 outline-none focus:border-blue-500'
                        },
                        HU_TYPES.map(t => h('option', { key: t.id, value: t.id }, `${t.name} (${formatHuTypeDims(t)})`))
                    )
                ),
                h(
                    'div',
                    null,
                    h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-0.5' }, 'Д (мм)'),
                    h('input', {
                        type: 'number',
                        value: huLengthInput,
                        onChange: e => onHuLengthInputChange(e.target.value),
                        disabled: disabled,
                        placeholder: 'мм',
                        className: 'w-full h-8 border border-slate-300 rounded px-2 text-xs font-mono outline-none focus:border-blue-500'
                    })
                ),
                h(
                    'div',
                    null,
                    h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-0.5' }, 'Ш (мм)'),
                    h('input', {
                        type: 'number',
                        value: huWidthInput,
                        onChange: e => onHuWidthInputChange(e.target.value),
                        disabled: disabled,
                        placeholder: 'мм',
                        className: 'w-full h-8 border border-slate-300 rounded px-2 text-xs font-mono outline-none focus:border-blue-500'
                    })
                ),
                h(
                    'div',
                    null,
                    h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-0.5' }, 'В (мм)'),
                    h('input', {
                        type: 'number',
                        value: huHeightInput,
                        onChange: e => onHuHeightInputChange(e.target.value),
                        disabled: disabled,
                        placeholder: 'мм',
                        className: 'w-full h-8 border border-slate-300 rounded px-2 text-xs font-mono outline-none focus:border-blue-500'
                    })
                ),
                h(
                    'div',
                    null,
                    h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-0.5' }, 'Тара (кг)'),
                    h('input', {
                        type: 'number',
                        step: '0.01',
                        value: huBaseWeightInput,
                        onChange: e => onHuBaseWeightInputChange(e.target.value),
                        disabled: disabled,
                        placeholder: 'кг',
                        className: 'w-full h-8 border border-slate-300 rounded px-2 text-xs font-mono outline-none focus:border-blue-500'
                    })
                )
            ),
            h(
                'div',
                { className: 'flex items-center gap-2 pt-0.5' },
                h('span', { className: 'text-[10px] font-bold text-slate-500 whitespace-nowrap' }, 'Вкласти одразу в HU:'),
                h(
                    'select',
                    {
                        value: huParentInput,
                        onChange: e => onHuParentInputChange(e.target.value),
                        disabled: disabled,
                        className: 'flex-1 h-7 border border-slate-200 rounded px-2 text-[11px] bg-slate-50 outline-none focus:border-blue-500'
                    },
                    h('option', { value: '' }, '— Верхній рівень (без батьківського HU) —'),
                    allHus.map(u => h('option', { key: u.id, value: u.id }, `${u.id} (${u.type})`))
                )
            )
        ),

        // 2. Блок сканування
        h(
            'div',
            { className: 'bg-white border border-slate-200 rounded-md p-3 shadow-2xs space-y-2 shrink-0' },
            h(
                'div',
                { className: 'flex items-center justify-between flex-wrap gap-2' },
                h(
                    'div',
                    { className: 'flex items-center gap-2' },
                    h('i', { className: 'fa-solid fa-barcode text-emerald-600 text-sm' }),
                    h('span', { className: 'font-bold text-xs text-slate-700' }, 'Сканування товару в HU:'),
                    selectedHu
                        ? h('span', { className: 'bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded font-mono text-xs font-bold' }, `${selectedHu.id} (${selectedHu.type})`)
                        : h('span', { className: 'bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[11px] font-bold' }, 'HU не обрано')
                ),
                h(
                    'label',
                    { className: 'inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer select-none' },
                    h('input', {
                        type: 'checkbox',
                        checked: autoEnterScan,
                        onChange: e => onAutoEnterScanChange(e.target.checked),
                        className: 'rounded border-slate-300 text-blue-600'
                    }),
                    'Авто-ENTER при скануванні'
                )
            ),
            h(
                'div',
                { className: 'flex gap-2' },
                h('input', {
                    ref: scanInputRef,
                    type: 'text',
                    value: scanInput,
                    disabled: disabled || !selectedHu,
                    onChange: e => {
                        const val = e.target.value;
                        onScanInputChange(val);
                        if (autoEnterScan && val.trim().length >= 8) {
                            // Невелика затримка для зчитування сканером
                        }
                    },
                    onKeyDown: e => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            onProcessScan(scanInput, scanQtyInput);
                        }
                    },
                    placeholder: selectedHu ? 'Скануйте EAN або введіть Reference та натисніть Enter...' : 'Спочатку створіть або оберіть HU нижче...',
                    className: 'flex-1 h-9 border-2 border-slate-300 focus:border-emerald-600 rounded px-3 text-xs font-mono font-bold outline-none disabled:bg-slate-100'
                }),
                h('input', {
                    type: 'number',
                    min: '1',
                    step: 'any',
                    value: scanQtyInput,
                    disabled: disabled || !selectedHu,
                    onChange: e => onScanQtyInputChange(e.target.value),
                    title: 'Кількість',
                    className: 'w-20 h-9 border border-slate-300 rounded px-2 text-xs font-mono font-bold text-center outline-none focus:border-emerald-600 disabled:bg-slate-100'
                }),
                h(
                    'button',
                    {
                        type: 'button',
                        disabled: disabled || !selectedHu || !scanInput.trim(),
                        onClick: () => onProcessScan(scanInput, scanQtyInput),
                        className: 'h-9 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded text-xs font-bold inline-flex items-center gap-1.5'
                    },
                    h('i', { className: 'fa-solid fa-check' }),
                    'Запакувати'
                )
            )
        ),

        // 3. Список HU та вміст вибраного HU
        h(
            'div',
            { className: 'grid grid-cols-1 lg:grid-cols-12 gap-2.5 flex-1 min-h-0' },

            // Список усіх HU сесії
            h(
                'div',
                { className: 'lg:col-span-5 bg-white border border-slate-200 rounded-md flex flex-col min-h-[220px] shadow-2xs' },
                h(
                    'div',
                    { className: 'px-3 py-2 border-b font-bold text-xs text-slate-700 flex items-center justify-between shrink-0' },
                    h('span', null, h('i', { className: 'fa-solid fa-boxes-packing mr-1.5 text-indigo-600' }), `Handling Units (${allHus.length})`),
                    selectedHu && h(
                        'button',
                        {
                            type: 'button',
                            disabled: disabled,
                            onClick: () => onDeleteHu(selectedHu.id),
                            className: 'text-[10px] text-rose-600 hover:text-rose-800 font-bold',
                            title: 'Видалити обраний HU та повернути кількість у завдання'
                        },
                        h('i', { className: 'fa-solid fa-trash mr-1' }),
                        'Видалити'
                    )
                ),
                h(
                    'div',
                    { className: 'overflow-y-auto p-2 space-y-1.5 flex-1' },
                    allHus.length === 0
                        ? h('div', { className: 'text-center text-slate-400 italic py-6 text-xs' }, 'Ще не створено жодного HU у цій сесії')
                        : allHus.map(u => {
                            const isSel = String(u.id) === String(selectedHuId);
                            const w = calculateHuWeight(u, allHus, masterLookup);
                            const totalQty = (u.items || []).reduce((s, it) => s + (Number(it.qty) || 0), 0);

                            return h(
                                'button',
                                {
                                    key: u.id,
                                    type: 'button',
                                    onClick: () => onSelectHuId(u.id),
                                    className: `w-full text-left p-2 rounded border transition-colors ${
                                        isSel
                                            ? 'bg-blue-50 border-blue-400 shadow-2xs'
                                            : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                                    }`
                                },
                                h(
                                    'div',
                                    { className: 'flex items-center justify-between gap-1' },
                                    h(
                                        'span',
                                        { className: 'font-mono font-bold text-xs text-slate-900' },
                                        u.id,
                                        h('span', { className: 'ml-1.5 text-[10px] font-sans bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded' }, u.type)
                                    ),
                                    h('span', { className: 'font-mono text-[11px] font-bold text-slate-700' }, `${w.totalWeight.toFixed(2)} кг${w.isManual ? ' ✎' : ''}`)
                                ),
                                h(
                                    'div',
                                    { className: 'flex items-center justify-between text-[10px] text-slate-500 mt-0.5' },
                                    h('span', null, `Поз: ${(u.items || []).length} • Шт: ${totalQty}`),
                                    u.parentId && h('span', { className: 'font-mono text-indigo-700 font-semibold' }, `↳ в ${u.parentId}`)
                                )
                            );
                        })
                )
            ),

            // Деталі обраного HU (вкладення, вага, товари)
            h(
                'div',
                { className: 'lg:col-span-7 bg-white border border-slate-200 rounded-md flex flex-col min-h-[220px] shadow-2xs' },
                h(
                    'div',
                    { className: 'px-3 py-2 border-b font-bold text-xs text-slate-700 flex items-center justify-between shrink-0' },
                    h('span', null, selectedHu ? `Вміст HU: ${selectedHu.id}` : 'Оберіть HU зліва'),
                    selectedWeight && h(
                        'span',
                        { className: 'font-mono text-[11px] text-emerald-700' },
                        `Разом: ${selectedWeight.totalWeight.toFixed(3)} кг (товар ${selectedWeight.itemsWeight.toFixed(2)} + тара ${selectedWeight.tareWeight.toFixed(2)} + вкл. ${selectedWeight.childrenWeight.toFixed(2)})`
                    )
                ),
                !selectedHu
                    ? h('div', { className: 'flex-1 flex items-center justify-center text-slate-400 italic text-xs p-4' }, 'Клікніть по будь-якому HU для перегляду складу, вкладення або редагування ваги.')
                    : h(
                        'div',
                        { className: 'p-3 overflow-y-auto space-y-3 flex-1' },
                        // Вкладення в батьківський HU та ручна вага
                        h(
                            'div',
                            { className: 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded p-2.5' },
                            h(
                                'div',
                                null,
                                h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-1' }, 'Вкласти цей HU в інший HU'),
                                h(
                                    'select',
                                    {
                                        value: selectedHu.parentId || '',
                                        disabled: disabled,
                                        onChange: e => onUpdateHuParent(selectedHu.id, e.target.value || null),
                                        className: 'w-full h-8 border border-slate-300 rounded px-2 text-xs bg-white outline-none focus:border-blue-500'
                                    },
                                    h('option', { value: '' }, '— Не вкладено (окремий HU) —'),
                                    availableParents.map(p => h('option', { key: p.id, value: p.id }, `${p.id} (${p.type})`))
                                )
                            ),
                            h(
                                'div',
                                null,
                                h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-1' }, 'Фактична / ручна вага (кг)'),
                                h(
                                    'div',
                                    { className: 'flex gap-1.5' },
                                    h('input', {
                                        type: 'number',
                                        step: '0.001',
                                        value: manualWeightDraft,
                                        disabled: disabled,
                                        onChange: e => setManualWeightDraft(e.target.value),
                                        placeholder: 'Авторозрахунок',
                                        className: 'flex-1 h-8 border border-slate-300 rounded px-2 text-xs font-mono bg-white outline-none focus:border-blue-500'
                                    }),
                                    h(
                                        'button',
                                        {
                                            type: 'button',
                                            disabled: disabled,
                                            onClick: () => {
                                                const parsed = manualWeightDraft.trim() === '' ? null : parseFloat(manualWeightDraft);
                                                onUpdateHuManualWeight(selectedHu.id, parsed !== null && !isNaN(parsed) ? parsed : null);
                                            },
                                            className: 'h-8 px-2.5 bg-slate-700 hover:bg-slate-800 text-white rounded text-[11px] font-bold'
                                        },
                                        'ОК'
                                    ),
                                    selectedWeight?.isManual && h(
                                        'button',
                                        {
                                            type: 'button',
                                            disabled: disabled,
                                            onClick: () => onUpdateHuManualWeight(selectedHu.id, null),
                                            title: 'Скинути ручну вагу на авторозрахунок',
                                            className: 'h-8 px-2 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded text-[11px] font-bold'
                                        },
                                        'Авто'
                                    )
                                )
                            )
                        ),

                        // Вкладені дочірні HU
                        childHus.length > 0 && h(
                            'div',
                            { className: 'space-y-1' },
                            h('div', { className: 'text-[10px] font-bold text-slate-500 uppercase tracking-wider' }, `Вкладені HU (${childHus.length}):`),
                            h(
                                'div',
                                { className: 'flex flex-wrap gap-1.5' },
                                childHus.map(ch => h(
                                    'button',
                                    {
                                        key: ch.id,
                                        type: 'button',
                                        onClick: () => onSelectHuId(ch.id),
                                        className: 'px-2 py-1 rounded bg-indigo-50 border border-indigo-200 text-indigo-900 font-mono text-[11px] font-bold hover:bg-indigo-100'
                                    },
                                    `${ch.id} (${ch.type})`
                                ))
                            )
                        ),

                        // Запаковані товари в цьому HU
                        h(
                            'div',
                            { className: 'space-y-1.5' },
                            h('div', { className: 'text-[10px] font-bold text-slate-500 uppercase tracking-wider' }, `Запаковані позиції (${(selectedHu.items || []).length}):`),
                            (!selectedHu.items || selectedHu.items.length === 0)
                                ? h('div', { className: 'text-xs text-slate-400 italic py-3 text-center border border-dashed border-slate-200 rounded' }, 'Цей HU поки порожній. Скануйте товар вище.')
                                : h(
                                    'div',
                                    { className: 'divide-y divide-slate-100 border border-slate-200 rounded' },
                                    selectedHu.items.map((it, idx) => h(
                                        'div',
                                        { key: `${it.reference}-${idx}`, className: 'p-2 flex items-center justify-between gap-2 text-xs hover:bg-slate-50' },
                                        h(
                                            'div',
                                            { className: 'min-w-0' },
                                            h(
                                                'div',
                                                { className: 'font-mono font-bold text-slate-800 flex items-center gap-1.5 flex-wrap' },
                                                it.reference,
                                                it.serials?.length > 0 && h('span', { className: 'bg-purple-100 text-purple-800 text-[9px] px-1.5 py-0.2 rounded font-bold' }, `SN: ${it.serials.length}`)
                                            ),
                                            it.description && h('div', { className: 'text-[10px] text-slate-500 truncate' }, it.description),
                                            it.serials?.length > 0 && h('div', { className: 'text-[10px] font-mono text-purple-700 break-all' }, `SN: ${it.serials.join(', ')}`)
                                        ),
                                        h(
                                            'div',
                                            { className: 'flex items-center gap-2 shrink-0' },
                                            h('span', { className: 'font-mono font-bold text-slate-800' }, `${it.qty} ${it.uom || ''}`),
                                            h(
                                                'button',
                                                {
                                                    type: 'button',
                                                    disabled: disabled,
                                                    onClick: () => onRemoveItemFromHu(selectedHu.id, idx),
                                                    className: 'text-rose-500 hover:text-rose-700 p-1',
                                                    title: 'Прибрати позицію з HU'
                                                },
                                                h('i', { className: 'fa-solid fa-xmark' })
                                            )
                                        )
                                    ))
                                )
                        )
                    )
            )
        )
    );
}
