const h = React.createElement;
const { useState } = React;

export function SessionDataModal({
    isOpen,
    onClose,
    sessions,
    isLoadingSessions,
    activeSession,
    onRefreshSessions,
    onCreateSession,
    onSelectSession,
    onUploadMasterExcel,
    onUploadTasksExcel,
    masterCount,
    tasksCount,
    isSyncing
}) {
    const [tab, setTab] = useState('sessions'); // 'sessions' | 'upload'
    const [newCompany, setNewCompany] = useState('');
    const [newShipment, setNewShipment] = useState('');

    if (!isOpen) return null;

    const handleCreate = async (e) => {
        e.preventDefault();
        const comp = newCompany.trim();
        const ship = newShipment.trim();
        if (!comp) return;
        const ok = await onCreateSession({ companyName: comp, shipment: ship });
        if (ok) {
            setNewCompany('');
            setNewShipment('');
            setTab('upload');
        }
    };

    return h(
        'div',
        {
            className: 'fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4',
            onClick: onClose
        },
        h(
            'div',
            {
                className: 'bg-white rounded-lg shadow-xl border border-slate-200 max-w-2xl w-full overflow-hidden flex flex-col max-h-[88vh]',
                onClick: e => e.stopPropagation()
            },
            // Header
            h(
                'div',
                { className: 'bg-sky-700 text-white px-4 py-3 flex items-center justify-between shrink-0' },
                h(
                    'div',
                    { className: 'flex items-center gap-2.5' },
                    h('i', { className: 'fa-solid fa-database text-lg text-sky-100' }),
                    h(
                        'div',
                        null,
                        h('h3', { className: 'font-bold text-sm' }, 'Сесії пакування та завантаження даних (Google Sheets)'),
                        h(
                            'p',
                            { className: 'text-[10px] text-sky-100' },
                            activeSession
                                ? `Активна сесія: ${activeSession.CompanyName} (${activeSession.SessionId})`
                                : 'Сесію ще не обрано'
                        )
                    )
                ),
                h(
                    'button',
                    {
                        type: 'button',
                        onClick: onClose,
                        className: 'text-white/80 hover:text-white w-7 h-7 flex items-center justify-center rounded-full hover:bg-sky-600 transition-colors',
                        title: 'Закрити'
                    },
                    h('i', { className: 'fa-solid fa-xmark' })
                )
            ),

            // Tabs
            h(
                'div',
                { className: 'flex border-b bg-slate-100 px-4 pt-2 gap-2 shrink-0' },
                h(
                    'button',
                    {
                        type: 'button',
                        onClick: () => setTab('sessions'),
                        className: `px-3 py-1.5 rounded-t text-xs font-bold border-t border-x transition-colors ${
                            tab === 'sessions'
                                ? 'bg-white text-sky-800 border-slate-200 -mb-px'
                                : 'bg-slate-200/60 text-slate-600 border-transparent hover:bg-slate-200'
                        }`
                    },
                    h('i', { className: 'fa-solid fa-folder-tree mr-1.5' }),
                    `Сесії (${sessions.length})`
                ),
                h(
                    'button',
                    {
                        type: 'button',
                        onClick: () => setTab('upload'),
                        className: `px-3 py-1.5 rounded-t text-xs font-bold border-t border-x transition-colors ${
                            tab === 'upload'
                                ? 'bg-white text-sky-800 border-slate-200 -mb-px'
                                : 'bg-slate-200/60 text-slate-600 border-transparent hover:bg-slate-200'
                        }`
                    },
                    h('i', { className: 'fa-solid fa-file-excel mr-1.5' }),
                    'Завантаження Excel (Master / Tasks)'
                )
            ),

            // Body
            h(
                'div',
                { className: 'p-4 overflow-y-auto flex-1 bg-slate-50/70 space-y-4' },
                tab === 'sessions'
                    ? h(
                        React.Fragment,
                        null,
                        // Форма створення нової сесії
                        h(
                            'form',
                            { onSubmit: handleCreate, className: 'bg-white border border-slate-200 rounded-md p-3 space-y-2.5 shadow-2xs' },
                            h('div', { className: 'text-[11px] font-bold text-slate-700 uppercase tracking-wider' }, 'Створити нову сесію в Google Sheets'),
                            h(
                                'div',
                                { className: 'grid grid-cols-1 sm:grid-cols-12 gap-2' },
                                h(
                                    'div',
                                    { className: 'sm:col-span-7' },
                                    h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-0.5' }, 'Компанія / Клієнт *'),
                                    h('input', {
                                        type: 'text',
                                        value: newCompany,
                                        onChange: e => setNewCompany(e.target.value),
                                        placeholder: 'Наприклад: ТОВ СВІТЛОТЕХНІКА',
                                        required: true,
                                        className: 'w-full h-8 border border-slate-300 rounded px-2.5 text-xs outline-none focus:border-sky-600'
                                    })
                                ),
                                h(
                                    'div',
                                    { className: 'sm:col-span-5' },
                                    h('label', { className: 'block text-[10px] font-bold text-slate-500 mb-0.5' }, 'Shipment (опціонально)'),
                                    h('input', {
                                        type: 'text',
                                        value: newShipment,
                                        onChange: e => setNewShipment(e.target.value),
                                        placeholder: '0001234567',
                                        className: 'w-full h-8 border border-slate-300 rounded px-2.5 text-xs font-mono outline-none focus:border-sky-600'
                                    })
                                )
                            ),
                            h(
                                'div',
                                { className: 'flex justify-end' },
                                h(
                                    'button',
                                    {
                                        type: 'submit',
                                        disabled: isSyncing || !newCompany.trim(),
                                        className: 'h-8 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white px-4 rounded text-xs font-bold inline-flex items-center gap-1.5'
                                    },
                                    h('i', { className: 'fa-solid fa-plus' }),
                                    'Створити та відкрити сесію'
                                )
                            )
                        ),

                        // Список існуючих сесій
                        h(
                            'div',
                            { className: 'bg-white border border-slate-200 rounded-md p-3 space-y-2 shadow-2xs' },
                            h(
                                'div',
                                { className: 'flex items-center justify-between' },
                                h('span', { className: 'text-[11px] font-bold text-slate-700 uppercase tracking-wider' }, 'Існуючі сесії'),
                                h(
                                    'button',
                                    {
                                        type: 'button',
                                        onClick: onRefreshSessions,
                                        disabled: isLoadingSessions,
                                        className: 'text-[11px] text-sky-700 hover:underline font-semibold inline-flex items-center gap-1'
                                    },
                                    h('i', { className: `fa-solid fa-rotate ${isLoadingSessions ? 'fa-spin' : ''}` }),
                                    'Оновити список'
                                )
                            ),
                            sessions.length === 0
                                ? h('div', { className: 'text-center py-6 text-slate-400 italic text-xs' }, isLoadingSessions ? 'Завантаження сесій...' : 'Сесій ще немає. Створіть першу сесію вище.')
                                : h(
                                    'div',
                                    { className: 'divide-y divide-slate-100 max-h-56 overflow-y-auto' },
                                    sessions.map(s => {
                                        const isCurrent = activeSession && String(activeSession.SessionId) === String(s.SessionId);
                                        return h(
                                            'div',
                                            {
                                                key: s.SessionId,
                                                className: `py-2 px-2.5 flex items-center justify-between gap-2 rounded ${isCurrent ? 'bg-sky-50 border border-sky-200' : 'hover:bg-slate-50'}`
                                            },
                                            h(
                                                'div',
                                                { className: 'min-w-0' },
                                                h(
                                                    'div',
                                                    { className: 'font-bold text-xs text-slate-800 truncate flex items-center gap-1.5' },
                                                    s.CompanyName || 'Без назви',
                                                    isCurrent && h('span', { className: 'bg-sky-600 text-white text-[9px] px-1.5 py-0.2 rounded uppercase' }, 'Активна')
                                                ),
                                                h(
                                                    'div',
                                                    { className: 'text-[10px] font-mono text-slate-500 truncate' },
                                                    `ID: ${s.SessionId}`,
                                                    s.Shipment ? ` • Ship: ${s.Shipment}` : ''
                                                )
                                            ),
                                            h(
                                                'button',
                                                {
                                                    type: 'button',
                                                    onClick: () => onSelectSession(s.SessionId),
                                                    disabled: isSyncing,
                                                    className: 'h-7 px-3 rounded text-[11px] font-bold bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white shrink-0'
                                                },
                                                isCurrent ? 'Перезавантажити' : 'Відкрити'
                                            )
                                        );
                                    })
                                )
                        )
                    )
                    : h(
                        'div',
                        { className: 'bg-white border border-slate-200 rounded-md p-3 space-y-4 shadow-2xs' },
                        !activeSession && h(
                            'div',
                            { className: 'bg-amber-50 border border-amber-300 rounded p-2.5 text-[11px] text-amber-900' },
                            h('i', { className: 'fa-solid fa-triangle-exclamation text-amber-600 mr-1.5' }),
                            'Спочатку створіть або оберіть сесію у вкладці «Сесії», щоб привʼязати до неї завдання.'
                        ),
                        h(
                            'div',
                            null,
                            h(
                                'div',
                                { className: 'flex justify-between items-center mb-1' },
                                h('label', { className: 'text-slate-700 text-[11px] font-bold uppercase tracking-wider' }, '1. Master Data (База матеріалів та EAN → Google Sheets + IDB)'),
                                h('span', { className: 'text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-bold' }, `В базі: ${masterCount} ряд.`)
                            ),
                            h('input', {
                                type: 'file',
                                accept: '.xlsx, .xls, .csv',
                                disabled: isSyncing,
                                onChange: e => {
                                    if (e.target.files?.[0]) {
                                        onUploadMasterExcel(e.target.files[0]);
                                        e.target.value = '';
                                    }
                                },
                                className: 'block w-full text-slate-600 file:mr-2.5 file:py-1 file:px-3 file:rounded file:border-0 file:text-[11px] file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border border-slate-300 rounded text-[11px] p-1 bg-slate-50/50'
                            })
                        ),
                        h(
                            'div',
                            null,
                            h(
                                'div',
                                { className: 'flex justify-between items-center mb-1' },
                                h('label', { className: 'text-slate-700 text-[11px] font-bold uppercase tracking-wider' }, '2. Завдання на пакування (Tasks / TO → Google Sheets)'),
                                h('span', { className: 'text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-bold' }, `У сесії: ${tasksCount} поз.`)
                            ),
                            h('input', {
                                type: 'file',
                                accept: '.xlsx, .xls, .csv',
                                disabled: isSyncing || !activeSession,
                                onChange: e => {
                                    if (e.target.files?.[0]) {
                                        onUploadTasksExcel(e.target.files[0]);
                                        e.target.value = '';
                                    }
                                },
                                className: 'block w-full text-slate-600 file:mr-2.5 file:py-1 file:px-3 file:rounded file:border-0 file:text-[11px] file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer border border-slate-300 rounded text-[11px] p-1 bg-slate-50/50 disabled:opacity-50'
                            })
                        )
                    )
            ),

            // Footer
            h(
                'div',
                { className: 'bg-white border-t px-4 py-2.5 flex justify-end shrink-0' },
                h(
                    'button',
                    {
                        type: 'button',
                        onClick: onClose,
                        className: 'px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs font-bold transition-colors'
                    },
                    'Закрити'
                )
            )
        )
    );
}
