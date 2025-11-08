<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TipperLoad extends Model
{
    use HasFactory;

    protected $fillable = [
        'tipper_number',
        'tipper_name',
        'load_type',
        'quantity',
        'unit',
        'origin',
        'destination',
        'price_per_load',
        'total_cost',
        'date',
        'notes',
        'submitted_by',
    ];

    protected $casts = [
        'quantity' => 'decimal:2',
        'price_per_load' => 'decimal:2',
        'total_cost' => 'decimal:2',
        'date' => 'date',
    ];

    /**
     * Get today's tipper loads.
     */
    public function scopeToday($query)
    {
        return $query->whereDate('date', today());
    }

    /**
     * Get tipper loads by tipper number.
     */
    public function scopeByTipperNumber($query, $number)
    {
        return $query->where('tipper_number', $number);
    }

    /**
     * Get tipper loads by load type.
     */
    public function scopeByLoadType($query, $type)
    {
        return $query->where('load_type', $type);
    }

    /**
     * Get tipper loads by date range.
     */
    public function scopeDateRange($query, $start, $end)
    {
        return $query->whereBetween('date', [$start, $end]);
    }

    /**
     * Get the tipper item associated with this load.
     */
    public function tipper()
    {
        return $this->belongsTo(Item::class, 'tipper_number', 'number');
    }
}
