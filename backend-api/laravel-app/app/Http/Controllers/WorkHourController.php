<?php

namespace App\Http\Controllers;

use App\Models\WorkHour;
use App\Events\DataChanged;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class WorkHourController extends Controller
{
    public function index(Request $request)
    {
        $query = WorkHour::query();

        if ($request->has('number')) {
            $query->where('number', $request->number);
        }

        if ($request->has('from') && $request->has('to')) {
            $query->whereBetween('date', [$request->from, $request->to]);
        }

        $workHours = $query->orderBy('date', 'desc')->get();
        return response()->json($workHours);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'number' => 'required|string',
            'name' => 'required|string',
            'type' => 'required|in:machine,employee,tool',
            'hours' => 'required|numeric|min:0',
            'hourly_rate' => 'required|numeric|min:0',
            'total_pay' => 'required|numeric|min:0',
            'date' => 'required|date',
            'submitted_by' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $workHour = WorkHour::create($request->all());

        // Broadcast event
        broadcast(new DataChanged('work-hours', 'created', $workHour))->toOthers();

        return response()->json(['message' => 'Work hour created', 'work_hour' => $workHour], 201);
    }

    public function update(Request $request, $id)
    {
        $workHour = WorkHour::find($id);
        if (!$workHour) {
            return response()->json(['error' => 'Work hour not found'], 404);
        }

        $workHour->update($request->all());

        // Broadcast event
        broadcast(new DataChanged('work-hours', 'updated', $workHour))->toOthers();

        return response()->json(['message' => 'Work hour updated', 'work_hour' => $workHour]);
    }

    public function today()
    {
        $workHours = WorkHour::today()->orderBy('date', 'desc')->get();
        return response()->json($workHours);
    }

    public function byNumber($number)
    {
        $workHours = WorkHour::byNumber($number)->orderBy('date', 'desc')->get();
        return response()->json($workHours);
    }

    public function destroy($id)
    {
        $workHour = WorkHour::find($id);
        if (!$workHour) {
            return response()->json(['error' => 'Work hour not found'], 404);
        }
        $workHourId = $workHour->id;
        $workHour->delete();

        // Broadcast event
        broadcast(new DataChanged('work-hours', 'deleted', ['id' => $workHourId]))->toOthers();

        return response()->json(['message' => 'Work hour deleted']);
    }

    public function statistics()
    {
        $stats = [
            'total_entries' => WorkHour::count(),
            'total_hours' => WorkHour::sum('hours'),
            'total_pay' => WorkHour::sum('total_pay'),
            'today_hours' => WorkHour::today()->sum('hours'),
            'today_pay' => WorkHour::today()->sum('total_pay'),
        ];

        return response()->json($stats);
    }
}
