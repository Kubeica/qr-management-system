<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Item extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'number',
        'type',
        'status',
        'location',
        'hourly_rate',
        'price_per_load',
        'notes',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'hourly_rate' => 'decimal:2',
        'price_per_load' => 'decimal:2',
    ];

    /**
     * Scope a query to only include items of a specific type.
     */
    public function scopeOfType($query, $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope a query to only include active items.
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope a query to only include machines.
     */
    public function scopeMachines($query)
    {
        return $query->where('type', 'machine');
    }

    /**
     * Scope a query to only include employees.
     */
    public function scopeEmployees($query)
    {
        return $query->where('type', 'employee');
    }

    /**
     * Scope a query to only include tools.
     */
    public function scopeTools($query)
    {
        return $query->where('type', 'tool');
    }

    /**
     * Scope a query to only include tippers.
     */
    public function scopeTippers($query)
    {
        return $query->where('type', 'tipper');
    }

    /**
     * Get work hours for this item.
     */
    public function workHours()
    {
        return $this->hasMany(WorkHour::class, 'number', 'number');
    }

    /**
     * Get scans for this item.
     */
    public function scans()
    {
        return $this->hasMany(Scan::class, 'item_number', 'number');
    }

    /**
     * Get tipper loads for this item (if it's a tipper).
     */
    public function tipperLoads()
    {
        return $this->hasMany(TipperLoad::class, 'tipper_number', 'number');
    }

    /**
     * Convert model to array with camelCase keys for frontend compatibility.
     */
    public function toArray()
    {
        $array = parent::toArray();

        return [
            'id' => $array['id'] ?? null,
            'name' => $array['name'] ?? null,
            'number' => $array['number'] ?? null,
            'type' => $array['type'] ?? null,
            'status' => $array['status'] ?? null,
            'location' => $array['location'] ?? null,
            'hourlyRate' => $array['hourly_rate'] ?? null,
            'pricePerLoad' => $array['price_per_load'] ?? null,
            'notes' => $array['notes'] ?? null,
            'createdAt' => $array['created_at'] ?? null,
            'updatedAt' => $array['updated_at'] ?? null,
        ];
    }
}
