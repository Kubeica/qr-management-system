<?php

namespace App\Http\Controllers;

use App\Models\Scan;
use App\Events\DataChanged;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ScanController extends Controller
{
    public function index(Request $request)
    {
        $query = Scan::query();

        if ($request->has('item_number')) {
            $query->where('item_number', $request->item_number);
        }

        if ($request->has('from') && $request->has('to')) {
            $query->whereBetween('timestamp', [$request->from, $request->to]);
        }

        $scans = $query->orderBy('timestamp', 'desc')->get();
        return response()->json($scans);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'item_number' => 'required|string',
            'item_name' => 'required|string',
            'item_type' => 'required|in:machine,employee,tool,tipper',
            'action' => 'required|in:check-in,check-out',
            'timestamp' => 'required|date',
            'submitted_by' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $scan = Scan::create($request->all());

        // Broadcast event
        broadcast(new DataChanged('scans', 'created', $scan))->toOthers();

        return response()->json(['message' => 'Scan created', 'scan' => $scan], 201);
    }

    public function today()
    {
        $scans = Scan::today()->orderBy('timestamp', 'desc')->get();
        return response()->json($scans);
    }

    public function byItemNumber($number)
    {
        $scans = Scan::byItemNumber($number)->orderBy('timestamp', 'desc')->get();
        return response()->json($scans);
    }

    public function destroy($id)
    {
        $scan = Scan::find($id);
        if (!$scan) {
            return response()->json(['error' => 'Scan not found'], 404);
        }
        $scanId = $scan->id;
        $scan->delete();

        // Broadcast event
        broadcast(new DataChanged('scans', 'deleted', ['id' => $scanId]))->toOthers();

        return response()->json(['message' => 'Scan deleted']);
    }
}
