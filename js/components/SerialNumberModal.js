const h = React.createElement;

export function SerialNumberModal({ modal, onClose, onConfirm }) {
    const [serials, setSerials] = React.useState([]);
    const [currentInput, setCurrentInput] = React.useState('');
    const [errorMsg, setErrorMsg] = React.useState('');
    const inputRef = React.useRef(null);

    React.useEffect(() => {
        if (!modal) return;
        setSerials([]);
        setCurrentInput('');
        setErrorMsg('');
        setTimeout(() => inputRef.current?.focus(), 50);
    }, [modal]);

    if (!modal) return null;

    const targetQty = Math.max(1, Number(modal.qty) || 1);
    const remaining = targetQty - serials.length;

    const handleAddSerial = (rawVal) => {
        const val = String(rawVal ?? '').trim();
        if (!val) return;
        if (serials.includes(val)) {
            setErrorMsg(`Серійний номер «${val}» вже додано!`);
            return;
        }
        if (serials.length >= targetQty) {
            setErrorMsg(`Вже введено максимальну кількість SN (${targetQty}).`);
            return;
        }
        const next = [...serials, val];
        setSerials(next);
        setCurrentInput('');
        setErrorMsg('');
        if (next.length >= targetQty) {
            onConfirm(next);
        } else {
            setTimeout(() => inputRef.current?.focus(), 20);
        }
    };

    const handleRemoveSerial = (idx) => {
        setSerials(prev => prev.filter((_, i) => i !== idx));
        setErrorMsg('');
        setTimeout(() => inputRef.current?.focus(), 20);
    };

    return h(
        'div',
        {
            className: 'fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4',
            onClick: onClose
        },
        h(
            'div',
            {
                className: 'bg-white rounded-lg shadow-xl border border-purple-200 max-w-md w-full overflow-hidden',
                onClick: e => e.stopPropagation()
            },
            h(
                'div',
                { className: 'bg-purple-700 text-white px-4 py-3 flex items-center justify-between' },
                h(
                    'div',
                    { className: 'flex items-center gap-2' },
                    h('i', { className: 'fa-solid fa-barcode text-lg text-purple-200' }),
                    h(
                        'div',
                        null,
                        h('h3', { className: 'font-bold text-sm' }, 'Обовʼязкове введення SN (Pofl = Z001)'),
                        h('p', { className: 'text-[10px] text-purple-100 font-mono' }, `${modal.reference} → HU ${modal.huId}`)
                    )
                ),
                h(
                    'button',
                    {
                        type: 'button',
                        onClick: onClose,
                        className: 'text-white/80 hover:text-white w-7 h-7 flex items-center justify-center rounded-full hover:bg-purple-600'
                    },
                    h('i', { className: 'fa-solid fa-xmark' })
                )
            ),
            h(
                'div',
                { className: 'p-4 space-y-3' },
                h(
                    'div',
                    { className: 'flex items-center justify-between bg-purple-50 border border-purple-200 rounded px-3 py-2 text-xs' },
                    h('span', { className: 'font-semibold text-purple-900' }, modal.description || modal.reference),
                    h(
                        'span',
                        { className: 'font-mono font-bold text-purple-700' },
                        `SN: ${serials.length} / ${targetQty}`
                    )
                ),
                h(
                    'div',
                    { className: 'flex gap-2' },
                    h('input', {
                        ref: inputRef,
                        type: 'text',
                        value: currentInput,
                        onChange: e => { setCurrentInput(e.target.value); setErrorMsg(''); },
                        onKeyDown: e => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddSerial(currentInput);
                            } else if (e.key === 'Escape') {
                                onClose();
                            }
                        },
                        placeholder: `Скануйте SN (${remaining} залишилось)...`,
                        className: 'flex-1 h-9 border-2 border-purple-300 rounded px-3 text-xs font-mono font-bold outline-none focus:border-purple-600'
                    }),
                    h(
                        'button',
                        {
                            type: 'button',
                            onClick: () => handleAddSerial(currentInput),
                            className: 'h-9 px-3.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-bold'
                        },
                        'Додати'
                    )
                ),
                errorMsg && h(
                    'div',
                    { className: 'text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded px-2.5 py-1.5' },
                    errorMsg
                ),
                serials.length > 0 && h(
                    'div',
                    { className: 'max-h-36 overflow-y-auto border border-slate-200 rounded p-2 bg-slate-50 space-y-1' },
                    serials.map((sn, i) => h(
                        'div',
                        { key: i, className: 'flex items-center justify-between bg-white px-2.5 py-1 rounded border text-xs font-mono' },
                        h('span', null, `${i + 1}. `, h('strong', null, sn)),
                        h(
                            'button',
                            {
                                type: 'button',
                                onClick: () => handleRemoveSerial(i),
                                className: 'text-rose-500 hover:text-rose-700 text-xs'
                            },
                            h('i', { className: 'fa-solid fa-trash-can' })
                        )
                    ))
                )
            ),
            h(
                'div',
                { className: 'bg-slate-50 border-t px-4 py-2.5 flex justify-end gap-2' },
                h(
                    'button',
                    {
                        type: 'button',
                        onClick: onClose,
                        className: 'px-3 py-1.5 rounded border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100'
                    },
                    'Скасувати'
                ),
                serials.length > 0 && h(
                    'button',
                    {
                        type: 'button',
                        onClick: () => onConfirm(serials),
                        className: 'px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold'
                    },
                    `Запакувати (${serials.length} SN)`
                )
            )
        )
    );
}
