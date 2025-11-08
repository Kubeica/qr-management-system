<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Scan extends Model
{
    use HasFactory;

    protected $fillable = [
        'item_number',
        'item_name',
        'item_type',
        'action',
        'timestamp',
        'location',
        'note',
        'submitted_by',
    ];

    protected $casts = [
        'timestamp' => 'datetime',
    ];

    /**
     * Get today's scans.
     */
    public function scopeToday($query)
    {
        return $query->whereDate('timestamp', today());
    }

    /**
     * Get scans by item number.
     */
    public function scopeByItemNumber($query, $number)
    {
        return $query->where('item_number', $number);
    }

    /**
     * Get scans by date range.
     */
    public function scopeDateRange($query, $start, $end)
    {
        return $query->whereBetween('timestamp', [$start, $end]);
    }
}
