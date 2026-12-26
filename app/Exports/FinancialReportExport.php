<?php

namespace App\Exports;

use Carbon\Carbon;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class FinancialReportExport implements FromArray, ShouldAutoSize, WithStyles
{
    protected array $report;

    public function __construct(array $report)
    {
        $this->report = $report;
    }

    public function array(): array
    {
        $report = $this->report;

        $monthNames = [
            1 => 'Januari', 2 => 'Februari',
            3 => 'Maret', 4 => 'April',
            5 => 'Mei', 6 => 'Juni',
            7 => 'Juli', 8 => 'Agustus',
            9 => 'September', 10 => 'Oktober',
            11 => 'November', 12 => 'Desember',
        ];

        $rows = [
            ['LAPORAN KEUANGAN CASHKU'],
            ['Periode', $monthNames[$report['month']] . ' ' . $report['year']],
            [],
            ['RINGKASAN'],
            ['Total Pemasukan', $report['income']],
            ['Total Pengeluaran', $report['expense']],
            ['Saldo Bersih', $report['balance']],
            ['Jumlah Transaksi', $report['transaction_count']],
            [],
            ['PENGELUARAN PER KATEGORI'],
            ['Kategori', 'Total', 'Persentase'],
        ];

        foreach ($report['categoryExpenses'] as $category) {
            $rows[] = [
                $category['name'],
                $category['total'],
                $category['percentage'] . '%',
            ];
        }

        $rows[] = [];
        $rows[] = ['DETAIL TRANSAKSI'];
        $rows[] = [
            'Tanggal',
            'Transaksi',
            'Jenis',
            'Kategori',
            'Dompet',
            'Nominal',
        ];

        foreach ($report['transactions'] as $transaction) {
            $rows[] = [
                Carbon::parse($transaction->transaction_date)->format('d/m/Y'),
                $transaction->title,
                $transaction->type === 'income' ? 'Pemasukan' : 'Pengeluaran',
                $transaction->category?->name ?? 'Lainnya',
                $transaction->wallet?->name ?? '-',
                (int) $transaction->amount,
            ];
        }

        return $rows;
    }

    public function styles(Worksheet $sheet): ?array
{
        $categoryHeaderRow = 11;
        $detailTitleRow = 13 + count($this->report['categoryExpenses']);
        $detailHeaderRow = $detailTitleRow + 1;

        $sheet->getStyle('A1:F1')->getFont()
            ->setBold(true)
            ->setSize(16);

        foreach ([4, 10, $detailTitleRow] as $row) {
            $sheet->getStyle("A{$row}")->getFont()->setBold(true);
        }

        foreach ([$categoryHeaderRow, $detailHeaderRow] as $row) {
            $sheet->getStyle("A{$row}:F{$row}")->getFont()->setBold(true);
        }

        return [];
    }
}
