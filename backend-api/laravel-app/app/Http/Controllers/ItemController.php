<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Events\DataChanged;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ItemController extends Controller
{
    /**
     * Get all items
     */
    public function index(Request $request)
    {
        $query = Item::query();

        // Filter by type if provided
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Search by name or number
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('number', 'LIKE', "%{$search}%");
            });
        }

        $items = $query->orderBy('created_at', 'desc')->get();

        return response()->json($items);
    }

    /**
     * Get single item
     */
    public function show($id)
    {
        $item = Item::find($id);

        if (!$item) {
            return response()->json(['error' => 'Item not found'], 404);
        }

        return response()->json($item);
    }

    /**
     * Get item by number
     */
    public function getByNumber($number)
    {
        $item = Item::where('number', $number)->first();

        if (!$item) {
            return response()->json(['error' => 'Item not found'], 404);
        }

        return response()->json($item);
    }

    /**
     * Get items by type
     */
    public function getByType($type)
    {
        $items = Item::where('type', $type)->get();
        return response()->json($items);
    }

    /**
     * Create new item
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string',
            'number' => 'required|string|unique:items',
            'type' => 'required|in:machine,employee,tool,tipper',
            'status' => 'in:active,inactive,maintenance',
            'hourly_rate' => 'numeric',
            'price_per_load' => 'numeric',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $item = Item::create($request->all());

        // Broadcast event
        broadcast(new DataChanged('items', 'created', $item))->toOthers();

        return response()->json([
            'message' => 'Item created successfully',
            'item' => $item,
        ], 201);
    }

    /**
     * Update item
     */
    public function update(Request $request, $id)
    {
        $item = Item::find($id);

        if (!$item) {
            return response()->json(['error' => 'Item not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'string',
            'number' => 'string|unique:items,number,' . $id,
            'type' => 'in:machine,employee,tool,tipper',
            'status' => 'in:active,inactive,maintenance',
            'hourly_rate' => 'numeric',
            'price_per_load' => 'numeric',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $item->update($request->all());

        // Broadcast event
        broadcast(new DataChanged('items', 'updated', $item))->toOthers();

        return response()->json([
            'message' => 'Item updated successfully',
            'item' => $item,
        ]);
    }

    /**
     * Delete item
     */
    public function destroy($id)
    {
        $item = Item::find($id);

        if (!$item) {
            return response()->json(['error' => 'Item not found'], 404);
        }

        // Store the item ID before deleting
        $itemId = $item->id;
        $item->delete();

        // Broadcast event
        broadcast(new DataChanged('items', 'deleted', ['id' => $itemId]))->toOthers();

        return response()->json(['message' => 'Item deleted successfully']);
    }

    /**
     * Get item statistics
     */
    public function statistics()
    {
        $stats = [
            'total' => Item::count(),
            'by_type' => [
                'machine' => Item::where('type', 'machine')->count(),
                'employee' => Item::where('type', 'employee')->count(),
                'tool' => Item::where('type', 'tool')->count(),
                'tipper' => Item::where('type', 'tipper')->count(),
            ],
            'by_status' => [
                'active' => Item::where('status', 'active')->count(),
                'inactive' => Item::where('status', 'inactive')->count(),
                'maintenance' => Item::where('status', 'maintenance')->count(),
            ],
        ];

        return response()->json($stats);
    }
}
