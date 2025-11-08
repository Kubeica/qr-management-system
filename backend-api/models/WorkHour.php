<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkHour extends Model
{
    use HasFactory;

    protected $fillable = [
        'number',
        'name',
        'type',
        'hours',
        'hourly_rate',
        'total_pay',
        'date',
        'location',
        'notes',
        'submitted_by',
    ];

    protected $casts = [
        'hours' => 'decimal:2',
        'hourly_rate' => 'decimal:2',
        'total_pay' => 'decimal:2',
        'date' => 'date',
    ];

    /**
     * Get today's work hours.
     */
    public function scopeToday($query)
    {
        return $query->whereDate('date', today());
    }

    /**
     * Get work hours by item number.
     */
    public function scopeByNumber($query, $number)
    {
        return $query->where('number', $number);
    }

    /**
     * Get work hours by date range.
     */
    public function scopeDateRange($query, $start, $end)
    {
        return $query->whereBetween('date', [$start, $end]);
    }

    /**
     * Get the item associated with this work hour.
     */
    public function item()
    {
        return $this->belongsTo(Item::class, 'number', 'number');
    }
}
