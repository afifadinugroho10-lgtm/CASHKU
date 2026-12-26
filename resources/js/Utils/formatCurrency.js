export const formatCurrency = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return 'Rp0';

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
};

export const formatNumberDots = (value) => {
    const digits = String(value ?? '').replace(/\D/g, '');
    if (!digits) return '';
    return Number(digits).toLocaleString('id-ID');
};

export const parseDigits = (value) => {
    return String(value ?? '').replace(/\D/g, '');
};