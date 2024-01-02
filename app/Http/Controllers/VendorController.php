<?php

namespace App\Http\Controllers;
use App\Models\Vendor;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class VendorController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $vendors = Vendor::all();
        return Inertia::render('Vendor/Index', [
            'vendors' => $vendors,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Vendor/Add');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $request->validate([
                'name' => 'required',
                'email' => 'required|email|unique:vendors,email|max:255',
            ]);

            $vendor = new Vendor();
            $vendor->name = $request->input('name');
            $vendor->email = $request->input('email');
            $vendor->closingBalance = $request->input('closingBalance');
            $vendor->closingBalanceDate = $request->input('closingBalanceDate');
            $vendor->phone = $request->input('phone');
            $vendor->officePhone = $request->input('officePhone');
            $vendor->city = $request->input('city');
            $vendor->state = $request->input('state');
            $vendor->postalCode = $request->input('postalCode');
            $vendor->address = $request->input('address');
            $vendor->category = $request->input('category');
            $vendor->addedBy = Auth::id();
            $vendor->save();

            return redirect()->route('vendor.index')->with('success', 'Vendor created successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('vendor.add')->with('errors', $errors);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $vendor = Vendor::find($id);
        if (!$vendor) {
            // Handle the case where the client with the given ID is not found
            abort(404, 'Vendor not found');
        }

        return Inertia::Render('Vendor/Edit', ['vendor' => $vendor]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $request->validate([
                'name' => 'required',
                'email' => [
                    'required',
                    'email',
                    Rule::unique('clients', 'email')->ignore($id),
                    'max:255',
                ],
            ]);

            // Find the client by ID
            $vendor = Vendor::find($id);

            // If the client is not found, return an error response
            if (!$vendor) {
                return response()->json(['error' => 'Vendor not found'], 404);
            }

            // Update client data
            $vendor->name = $request->input('name');
            $vendor->email = $request->input('email');
            $vendor->closingBalance = $request->input('closingBalance');
            $vendor->closingBalanceDate = $request->input('closingBalanceDate');
            $vendor->phone = $request->input('phone');
            $vendor->officePhone = $request->input('officePhone');
            $vendor->city = $request->input('city');
            $vendor->state = $request->input('state');
            $vendor->postalCode = $request->input('postalCode');
            $vendor->address = $request->input('address');
            $vendor->category = $request->input('category');

            // Check if the user has permission to update the client
            // Example: You might want to implement a policy or other authorization logic here

            // Save the updated client
            $vendor->save();

            return redirect()->route('vendor.index')->with('success', 'Vendor updated successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('vendor.edit', ['id' => $id])->with('errors', $errors);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request)
    {
        {
            try {
                // Retrieve the client ID from the request
                $id = $request->input('vendorId');

                // Find the client by ID
                $vendor = Vendor::findOrFail($id);

                // Check if the user has permission to delete the client
                // Example: You might want to implement a policy or other authorization logic here

                // Delete the client
                $vendor->delete();

                // You can also return a success message or redirect as needed
                return redirect()->route('vendor.index')->with('success', 'Vendor deleted successfully');
            } catch (\Exception $e) {
                // Handle exceptions or errors, you might want to log them
                return redirect()->route('vendor.index')->with('error', 'Failed to delete vendor');
            }
        }
    }
}
