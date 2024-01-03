<?php

namespace App\Http\Controllers;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\Client;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ClientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $clients = Client::all();
        return Inertia::render('Client/Index', [
            'clients' => $clients,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Client/Add');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $request->validate([
                'name' => 'required',
                'email' => 'required|email|unique:clients,email|max:255',
            ]);

            $client = new Client();
            $client->name = $request->input('name');
            $client->email = $request->input('email');
            $client->closingBalance = $request->input('closingBalance');
            $client->closingBalanceDate = $request->input('closingBalanceDate');
            $client->phone = $request->input('phone');
            $client->officePhone = $request->input('officePhone');
            $client->city = $request->input('city');
            $client->state = $request->input('state');
            $client->postalCode = $request->input('postalCode');
            $client->address = $request->input('address');
            $client->addedBy = Auth::id();
            $client->save();

            return redirect()->route('client.index')->with('success', 'Client created successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('client.store')->with('errors', $errors);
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
        $client = Client::find($id);
        if (!$client) {
            // Handle the case where the client with the given ID is not found
            abort(404, 'Client not found');
        }

        return Inertia::Render('Client/Edit', ['client' => $client]);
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
            $client = Client::find($id);

            // If the client is not found, return an error response
            if (!$client) {
                return response()->json(['error' => 'Client not found'], 404);
            }

            // Update client data
            $client->name = $request->input('name');
            $client->email = $request->input('email');
            $client->closingBalance = $request->input('closingBalance');
            $client->closingBalanceDate = $request->input('closingBalanceDate');
            $client->phone = $request->input('phone');
            $client->officePhone = $request->input('officePhone');
            $client->city = $request->input('city');
            $client->state = $request->input('state');
            $client->postalCode = $request->input('postalCode');
            $client->address = $request->input('address');

            // Check if the user has permission to update the client
            // Example: You might want to implement a policy or other authorization logic here

            // Save the updated client
            $client->save();

            return redirect()->route('client.index')->with('success', 'Client updated successfully');
        } catch (ValidationException $e) {
            $errors = $e->errors();
            return redirect()->route('client.edit', ['id' => $id])->with('errors', $errors);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request)
    {
        try {
            // Retrieve the client ID from the request
            $id = $request->input('clientId');

            // Find the client by ID
            $client = Client::findOrFail($id);

            // Check if the user has permission to delete the client
            // Example: You might want to implement a policy or other authorization logic here

            // Delete the client
            $client->delete();

            // You can also return a success message or redirect as needed
            return redirect()->route('client.index')->with('success', 'Client deleted successfully');
        } catch (\Exception $e) {
            // Handle exceptions or errors, you might want to log them
            return redirect()->route('client.index')->with('error', 'Failed to delete client');
        }
    }
}
