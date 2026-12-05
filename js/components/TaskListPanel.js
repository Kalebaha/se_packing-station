import { formatToNumber } from '../utils.js';

const h = React.createElement;

export const TaskListPanel = React.memo(function TaskListPanel({
    tasks,
    rawTasks,
    sortedTasks,
    taskFilter,
    onTaskFilterChange,
    taskSort,
    onTaskSortChange,
    taskSearchTerm,
    onTaskSearchTermChange,
    snRequiredMaterialsSet,
    expandedTaskRefs,
    onToggleTaskDetails,
    onToggleDiscrepancy
}) {
    const rawDetailsByRef = React.useMemo(() => {
        const map = new Map();
        for (let i = 0; i < rawTasks.length; i++) {
            const rt = rawTasks[i];
            const ref = rt.Material;
            if (!ref) continue;
            let groupMap = map.get(ref);
            if (!groupMap) {
                groupMap = new Map();
                map.set(ref, groupMap);
            }
            const bin = rt.StorageBin || 'Невідомо';
            const storageType = rt.StorageType && rt.StorageType !== '-' ? rt.StorageType : '';
            const toNumber = formatToNumber(rt.ToNumber);
            const delivery = rt.Delivery && rt.Delivery !== '-' ? rt.Delivery : '-';
            const bun = rt.BUn || '';
            const isSn = rt.Pofl === 'Z001';
            const key = `${bin}__${storageType}__${toNumber}__${delivery}__${bun}__${isSn}`;

            let entry = groupMap.get(key);
            if (!entry) {
                entry = { bin, storageType, toNumber, delivery, bun, isSn, qty: 0 };
                groupMap.set(key, entry);
            }
            entry.qty += (Number(rt.Qty) || 0);
        }
        const result = new Map();
        map.forEach((groupMap, ref) => {
            result.set(ref, Array.from(groupMap.values()));
        });
        return result;
    }, [rawTasks]);

    return h(
        'div',
        { className: 'bg-white flex-1 rounded-md shadow-sm border border-slate-200 flex flex-col min-h-0' },
        h(
            'h2',
            { className: 'font-bold border-b p-2 flex items-center justify-between text-slate-600 shrink-0 flex-wrap gap-2' },
            h(
                'div',
                { className: 'flex items-center gap-1.5' },
                h('i', { className: 'fa-solid fa-file-lines text-slate-500' }),
                h('span', null, 'Огляд Завдань'),
                tasks.length > 0 && h(
                    'span',
                    { className: 'text-[10px] font-normal text-slate-400' },
                    `(${sortedTasks.length}/${tasks.length})`
                )
            ),
            h(
                'div',
                { className: 'flex items-center gap-1.5 w-full' },
                h(
                    'select',
                    {
                        value: taskFilter,
                        onChange: e => onTaskFilterChange(e.target.value),
                        className: 'flex-1 min-w-0 text-[10px] border border-slate-200 rounded outline-none text-slate-600 font-normal p-1 bg-slate-50 focus:border-blue-400 cursor-pointer'
                    },
                    h('option', { value: 'all' }, 'Всі'),
                    h('option', { value: 'remaining' }, 'Залишки'),
                    h('option', { value: 'packed' }, 'Запаковано'),
                    h('option', { value: 'sn' }, 'Потрібен SN (Z001)'),
                    h('option', { value: 'discrepancy' }, 'З розбіжностями')
                ),
                h(
                    'select',
                    {
                        value: taskSort,
                        onChange: e => onTaskSortChange(e.target.value),
                        className: 'flex-1 min-w-0 text-[10px] border border-slate-200 rounded outline-none text-slate-600 font-normal p-1 bg-slate-50 focus:border-blue-400 cursor-pointer'
                    },
                    h('option', { value: 'default' }, 'За замовчуванням'),
                    h('option', { value: 'qty-desc' }, 'К-сть: Більше-Менше'),
                    h('option', { value: 'qty-asc' }, 'К-сть: Менше-Більше')
                )
            )
        ),
        h(
            'div',
            { className: 'px-2 pt-2 shrink-0' },
            h(
                'div',
                { className: 'relative flex items-center' },
                h('i', { className: 'fa-solid fa-magnifying-glass text-slate-400 text-[10px] absolute left-2.5 pointer-events-none' }),
                h('input', {
                    type: 'text',
                    value: taskSearchTerm,
                    onChange: e => onTaskSearchTermChange(e.target.value),
                    onKeyDown: e => {
                        if (e.key === 'Escape' && taskSearchTerm) onTaskSearchTermChange('');
                    },
                    placeholder: 'Пошук: артикул, EAN, опис, Delivery, TO, комірка...',
                    className: 'w-full border border-slate-200 rounded pl-7 pr-6 py-1.5 text-[11px] outline-none focus:border-blue-500 bg-slate-50/70 focus:bg-white transition-colors'
                }),
                taskSearchTerm && h(
                    'button',
                    {
                        type: 'button',
                        onClick: () => onTaskSearchTermChange(''),
                        className: 'absolute right-1.5 text-slate-400 hover:text-slate-600 w-4 h-4 flex items-center justify-center rounded-full hover:bg-slate-200/70',
                        title: 'Очистити пошук'
                    },
                    h('i', { className: 'fa-solid fa-xmark text-[10px]' })
                )
            )
        ),
        h(
            'div',
            { className: 'overflow-y-auto flex-1 p-2' },
            sortedTasks.length === 0
                ? h(
                    'div',
                    { className: 'text-center text-slate-400 py-4 italic' },
                    tasks.length === 0 ? 'Завдання не завантажені' : 'Нічого не знайдено за критеріями пошуку'
                )
                : h(
                    'ul',
                    { className: 'space-y-1' },
                    sortedTasks.map(t => {
                        const isSnItem = t.requiresSn || snRequiredMaterialsSet.has(t.Reference);
                        const isExpanded = !!expandedTaskRefs[t.Reference];
                        const details = isExpanded ? rawDetailsByRef.get(t.Reference) : null;
                        const isDone = (Number(t.Packed_Qty) || 0) >= (Number(t.Planned_Qty) || 0);
                        const deliveryStr = String(t.Delivery_No ?? '').trim();
                        const toStr = String(t.TO_No ?? '').trim();

                        return h(
                            'li',
                            {
                                key: t.Reference,
                                className: `p-2 rounded border flex flex-col gap-1 ${
                                    isDone
                                        ? 'bg-green-50 border-green-200'
                                        : t.discrepancy_fixed
                                            ? 'bg-red-50 border-red-300'
                                            : isSnItem
                                                ? 'bg-purple-50/40 border-purple-200'
                                                : 'bg-slate-50 border-slate-200'
                                }`
                            },
                            h(
                                'div',
                                { className: 'flex justify-between items-center w-full' },
                                h(
                                    'div',
                                    null,
                                    h(
                                        'div',
                                        { className: 'flex items-center gap-1.5 flex-wrap' },
                                        h('div', { className: 'font-mono font-bold text-sm text-slate-900 tracking-tight' }, t.Reference),
                                        isSnItem && h(
                                            'span',
                                            { className: 'bg-purple-600 text-white text-[9px] px-1.5 py-0.2 rounded font-bold tracking-wider', title: 'Серійний номер (Pofl = Z001)' },
                                            'SN'
                                        ),
                                        h(
                                            'button',
                                            {
                                                type: 'button',
                                                onClick: () => onToggleTaskDetails(t.Reference),
                                                className: `text-[10px] w-5 h-5 flex items-center justify-center rounded-full transition-colors ${
                                                    isExpanded ? 'bg-blue-200 text-blue-700' : 'text-slate-400 hover:bg-slate-200 hover:text-slate-600'
                                                }`,
                                                title: 'Деталі підбору (комірки, TO, Delivery)'
                                            },
                                            h('i', { className: `fa-solid ${isExpanded ? 'fa-chevron-up' : 'fa-circle-info'}` })
                                        )
                                    ),
                                    (deliveryStr || toStr) && h(
                                        'div',
                                        { className: 'text-[10px] text-slate-500 flex flex-wrap gap-x-2' },
                                        deliveryStr && h('span', null, 'Del: ', h('span', { className: 'font-mono font-semibold' }, deliveryStr)),
                                        toStr && h('span', null, 'TO: ', h('span', { className: 'font-mono font-semibold' }, toStr.split(',').map(s => formatToNumber(s)).join(', ')))
                                    )
                                ),
                                h(
                                    'div',
                                    { className: 'text-right' },
                                    h(
                                        'div',
                                        { className: `font-mono text-sm font-bold ${isDone ? 'text-green-600' : t.discrepancy_fixed ? 'text-red-600' : 'text-slate-700'}` },
                                        `${t.Packed_Qty} / ${t.Planned_Qty} `,
                                        t.BUn && h('span', { className: 'text-[11px] font-normal text-slate-500' }, t.BUn)
                                    ),
                                    (Number(t.Packed_Qty) || 0) < (Number(t.Planned_Qty) || 0) && h(
                                        'div',
                                        { className: 'text-[10px] text-amber-600 font-bold' },
                                        `Залишилось: ${(Number(t.Planned_Qty) || 0) - (Number(t.Packed_Qty) || 0)} ${t.BUn || ''}`
                                    )
                                )
                            ),
                            isExpanded && h(
                                'div',
                                { className: 'mt-1 pt-1.5 border-t border-slate-200/60' },
                                h('div', { className: 'text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1' }, 'Комірки підбору / TO / Delivery:'),
                                h(
                                    'div',
                                    { className: 'space-y-1' },
                                    details && details.length > 0
                                        ? details.map((item, dIdx) => h(
                                            'div',
                                            { key: dIdx, className: 'flex flex-col bg-white/80 px-2 py-1 rounded border border-slate-200/80 text-[10px] gap-0.5' },
                                            h(
                                                'div',
                                                { className: 'flex justify-between items-center' },
                                                h(
                                                    'span',
                                                    { className: 'text-slate-700 font-semibold flex items-center gap-1' },
                                                    h('i', { className: 'fa-solid fa-location-dot text-blue-500' }),
                                                    item.bin,
                                                    item.storageType && h('span', { className: 'text-[9px] text-slate-400 font-normal' }, `(${item.storageType})`),
                                                    item.isSn && h('span', { className: 'bg-purple-100 text-purple-800 text-[8px] px-1 rounded font-bold' }, 'SN')
                                                ),
                                                h('span', { className: 'font-mono font-bold text-slate-800' }, `${item.qty} ${item.bun || t.BUn || 'шт'}`)
                                            ),
                                            h(
                                                'div',
                                                { className: 'flex flex-wrap gap-x-2.5 gap-y-0.5 text-[9px] text-slate-500 pl-3.5' },
                                                h('span', null, 'TO: ', h('strong', { className: 'font-mono text-slate-700' }, item.toNumber)),
                                                h('span', null, 'Del: ', h('strong', { className: 'font-mono text-slate-700' }, item.delivery))
                                            )
                                        ))
                                        : h('div', { className: 'text-[10px] text-slate-400 italic' }, 'Дані про комірки відсутні')
                                )
                            ),
                            (Number(t.Packed_Qty) || 0) < (Number(t.Planned_Qty) || 0) && h(
                                'div',
                                { className: 'flex justify-end mt-1 border-t border-slate-200/50 pt-1' },
                                h(
                                    'button',
                                    {
                                        type: 'button',
                                        onClick: () => onToggleDiscrepancy(t.Reference),
                                        className: `text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wider transition-colors ${
                                            t.discrepancy_fixed ? 'bg-red-200 text-red-800 hover:bg-red-300' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                                        }`
                                    },
                                    t.discrepancy_fixed ? 'Розбіжність зафіксовано ✓' : 'Зафіксувати розбіжність'
                                )
                            )
                        );
                    })
                )
        )
    );
});
