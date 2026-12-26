import { formatNumberDots, parseDigits } from '../Utils/formatCurrency';

export default function RupiahInput({
    value,
    onChange,
    placeholder = '0',
    className = '',
    ...props
}) {
    return (
        <input
            type="text"
            inputMode="numeric"
            value={formatNumberDots(value)}
            onChange={(e) => onChange(parseDigits(e.target.value))}
            placeholder={placeholder}
            className={className}
            {...props}
        />
    );
}