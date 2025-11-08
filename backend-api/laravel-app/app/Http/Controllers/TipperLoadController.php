<?php

namespace App\Http\Controllers;

use App\Models\TipperLoad;
use App\Events\DataChanged;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class TipperLoadController extends Controller
{
    public function index(Request $request)
    {
        $query = TipperLoad::query();

        if ($request->has('tipper_number')) {
            $query->where('tipper_number', $request->tipper_number);
        }

        if ($request->has('load_type')) {
            $query->where('load_type', $request->load_type);
        }

        if ($request->has('from') && $request->has('to')) {
            $query->whereBetween('date', [$request->from, $request->to]);
        }

        $tipperLoads = $query->orderBy('date', 'desc')->get();
        return response()->json($tipperLoads);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'tipper_number' => 'required|string',
            'tipper_name' => 'required|string',
            'load_type' => 'required|string',
            'quantity' => 'required|numeric|min:0',
            'price_per_load' => 'required|numeric|min:0',
            'total_cost' => 'required|numeric|min:0',
            'date' => 'required|date',
            'submitted_by' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $tipperLoad = TipperLoad::create($request->all());

        // Broadcast event
        broadcast(new DataChanged('tipper-loads', 'created', $tipperLoad))->toOthers();

        return response()->json(['message' => 'Tipper load created', 'tipper_load' => $tipperLoad], 201);
    }

    public function update(Request $request, $id)
    {
        $tipperLoad = TipperLoad::find($id);
        if (!$tipperLoad) {
            return response()->json(['error' => 'Tipper load not found'], 404);
        }

        $tipperLoad->update($request->all());

        // Broadcast event
        broadcast(new DataChanged('tipper-loads', 'updated', $tipperLoad))->toOthers();

        return response()->json(['message' => 'Tipper load updated', 'tipper_load' => $tipperLoad]);
    }

    public function today()
    {
        $tipperLoads = TipperLoad::today()->orderBy('date', 'desc')->get();
        return response()->json($tipperLoads);
    }

    public function byTipperNumber($number)
    {
        $tipperLoads = TipperLoad::byTipperNumber($number)->orderBy('date', 'desc')->get();
        return response()->json($tipperLoads);
    }

    public function destroy($id)
    {
        $tipperLoad = TipperLoad::find($id);
        if (!$tipperLoad) {
            return response()->json(['error' => 'Tipper load not found'], 404);
        }
        $tipperLoadId = $tipperLoad->id;
        $tipperLoad->delete();

        // Broadcast event
        broadcast(new DataChanged('tipper-loads', 'deleted', ['id' => $tipperLoadId]))->toOthers();

        return response()->json(['message' => 'Tipper load deleted']);
    }

    /**
     * Get tipper loads summary grouped by tipper
     */
    public function summary(Request $request)
    {
        $query = TipperLoad::query();

        if ($request->has('from') && $request->has('to')) {
            $query->whereBetween('date', [$request->from, $request->to]);
        }

        $summary = $query->select(
            'tipper_number',
            'tipper_name',
            'load_type',
            DB::raw('SUM(quantity) as total_quantity'),
            DB::raw('SUM(total_cost) as total_cost'),
            DB::raw('COUNT(*) as load_count')
        )
        ->groupBy('tipper_number', 'tipper_name', 'load_type')
        ->orderBy('total_quantity', 'desc')
        ->get();

        // Group by tipper
        $grouped = [];
        foreach ($summary as $item) {
            $key = $item->tipper_number;
            if (!isset($grouped[$key])) {
                $grouped[$key] = [
                    'tipper_number' => $item->tipper_number,
                    'tipper_name' => $item->tipper_name,
                    'load_types' => [],
                    'total_loads' => 0,
                    'total_cost' => 0,
                ];
            }
            $grouped[$key]['load_types'][$item->load_type] = $item->total_quantity;
            $grouped[$key]['total_loads'] += $item->total_quantity;
            $grouped[$key]['total_cost'] += $item->total_cost;
        }

        return response()->json(array_values($grouped));
    }

    public function statistics()
    {
        $stats = [
            'total_loads' => TipperLoad::count(),
            'total_quantity' => TipperLoad::sum('quantity'),
            'total_revenue' => TipperLoad::sum('total_cost'),
            'today_loads' => TipperLoad::today()->count(),
            'today_quantity' => TipperLoad::today()->sum('quantity'),
            'today_revenue' => TipperLoad::today()->sum('total_cost'),
        ];

        return response()->json($stats);
    }
}
