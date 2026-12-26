
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Keuangan CASHKU</title>

    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 10px;
            color: #243746;
        }

        h1 {
            text-align: center;
            color: #0F9D8A;
            margin-bottom: 5px;
        }

        .subtitle {
            text-align: center;
            margin-bottom: 25px;
            color: #718096;
        }

        h3 {
            color: #0F9D8A;
            margin-top: 22px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        th, td {
            border: 1px solid #DCE5E8;
            padding: 7px;
            text-align: left;
        }

        th {
            background: #EAF5F3;
        }

        .summary td:first-child {
            font-weight: bold;
            width: 45%;
        }

        .amount {
            text-align: right;
        }

        .footer {
            margin-top: 25px;
            text-align: center;
            color: #718096;
            font-size: 9px;
        }
    </style>
</head>

<body>

    <h1>CASHKU</h1>

    <div class="subtitle">
        Laporan Keuangan Bulanan
        <br>
        Periode:
        {{ $period->translatedFormat('F Y') }}
    </div>

    <h3>Ringkasan Keuangan</h3>

    <table class="summary">
        <tr>
            <td>Total Pemasukan</td>
            <td class="amount">
                Rp{{ number_format($income, 0, ',', '.') }}
            </td>
        </tr>
        <tr>
            <td>Total Pengeluaran</td>
            <td class="amount">
                Rp{{ number_format($expense, 0, ',', '.') }}
            </td>
        </tr>
        <tr>
            <td>Saldo Bersih</td>
            <td class="amount">
                Rp{{ number_format($balance, 0, ',', '.') }}
            </td>
        </tr>
        <tr>
            <td>Jumlah Transaksi</td>
            <td>{{ $transaction_count }}</td>
        </tr>
    </table>

    <h3>Pengeluaran per Kategori</h3>

    <table>
        <thead>
            <tr>
                <th>Kategori</th>
                <th>Total</th>
                <th>Persentase</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($categoryExpenses as $category)
                <tr>
                    <td>{{ $category['name'] }}</td>
                    <td class="amount">
                        Rp{{ number_format($category['total'], 0, ',', '.') }}
                    </td>
                    <td>{{ $category['percentage'] }}%</td>
                </tr>
            @empty
                <tr>
                    <td colspan="3">Belum ada pengeluaran.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <h3>Detail Transaksi</h3>

    <table>
        <thead>
            <tr>
                <th>Tanggal</th>
                <th>Transaksi</th>
                <th>Jenis</th>
                <th>Kategori</th>
                <th>Dompet</th>
                <th>Nominal</th>
            </tr>
        </thead>

        <tbody>
            @forelse ($transactions as $transaction)
                <tr>
                    <td>
                        {{ \Carbon\Carbon::parse($transaction->transaction_date)->format('d/m/Y') }}
                    </td>
                    <td>{{ $transaction->title }}</td>
                    <td>
                        {{ $transaction->type === 'income' ? 'Pemasukan' : 'Pengeluaran' }}
                    </td>
                    <td>{{ $transaction->category?->name ?? 'Lainnya' }}</td>
                    <td>{{ $transaction->wallet?->name ?? '-' }}</td>
                    <td class="amount">
                        Rp{{ number_format($transaction->amount, 0, ',', '.') }}
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="6">Belum ada transaksi.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Dokumen dibuat secara otomatis oleh CASHKU.
    </div>

</body>
</html>
