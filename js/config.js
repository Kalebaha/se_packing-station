export const APP_CONFIG = {
    version: '3.6-sheets',
    // ВСТАВТЕ СЮДИ ВАШ URL З GOOGLE APPS SCRIPT DEPLOYMENT:
    sheetsApiUrl: 'https://script.google.com/macros/s/AKfycbxPabrMqLo5nkfSvlmuZce7uWDrLt5pghINCRh13NW9urx5nsznRw-VNCD0zeYvq8j9/exec',
    defaultPrinterIp: '10.206.71.142',
    defaultPrinterPort: 9100,
    gatewayPingUrl: 'http://localhost:3000/ping',
    gatewayPrintUrl: 'http://localhost:3000/print',
    idbName: 'HupastSheetsDB',
    idbStore: 'cache',
    storageKeys: {
        activeSessionId: 'hupast_active_session_id',
        recentCompanies: 'hupast_recent_companies',
        printerIp: 'hupast_printer_ip',
        autoPrint: 'hupast_auto_print',
        printCopies: 'hupast_print_copies',
        autoConfirmScan: 'hupast_auto_confirm_scan',
        autoConfirmQty: 'hupast_auto_confirm_qty'
    }
};

// Типи HU (габарити в мм, базова вага тари в КГ)
export const HU_TYPES = [
    { id: 'S00', name: 'Рейка S00 (розміри вручну)', category: 'box', l: '', w: '', h: '', baseWeight: 1 },
    { id: 'S01', name: 'Короб S01', category: 'box', l: 400, w: 150, h: 150, baseWeight: 1 },
    { id: 'S02', name: 'Короб S02', category: 'box', l: 400, w: 300, h: 150, baseWeight: 1 },
    { id: 'S03', name: 'Короб S03', category: 'box', l: 400, w: 300, h: 300, baseWeight: 1 },
    { id: 'S04', name: 'Короб S04', category: 'box', l: 600, w: 400, h: 300, baseWeight: 1 },
    { id: 'P06', name: 'Палета P06', category: 'pallet', l: 600, w: 800, h: '', baseWeight: 9 },
    { id: 'P10', name: 'Палета P10', category: 'pallet', l: 1200, w: 1000, h: '', baseWeight: 17 },
    { id: 'P12', name: 'Палета P12', category: 'pallet', l: 1200, w: 800, h: '', baseWeight: 13 },
    { id: 'P20', name: 'Палета P20', category: 'pallet', l: 2000, w: 1200, h: '', baseWeight: 26 },
    { id: 'B12', name: 'Контейнер B12', category: 'pallet', l: 615, w: 815, h: '', baseWeight: 8 }
];

export const HU_TYPE_MAP = new Map(HU_TYPES.map(t => [t.id, t]));
export const VOLUME_HU_TYPE_ORDER = ['P06', 'P12', 'P10', 'P20', 'B12'];
