<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory;

 protected $fillable = [
        'issueDate',
        'travel_date',
        'sector',
        'pax_name',
        'ticket_no',
        'pnr',
        'airlines',
        'cabin',
        'client',
        'vendor',
        'service',
        'addedBy',
        'customerName',
        'sale_price',
        'remarks',
        'cost',
        'final_cost',
        'profit',
        'gross_profit',
        'sale',
        "passportNo",
        "mobileNo",
        "baseFare",
        "grossFare",
        "com",
        "penalty",
        "billStatus"
    ];

    public function client() {
        return $this->belongsTo(Client::class, 'client', 'id');
    }

    public function vendor() {
        return $this->belongsTo(Vendor::class, 'vendor', 'id');
    }

    public function account() {
        return $this->belongsTo(Account::class, 'account', 'id');
    }

    public function addedBy(){
        return $this->belongsTo(User::class, 'addedBy', 'id');
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewedBy', 'id');
    }

    public function transactions() {
        return $this->hasMany(Transaction::class);
    }

    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }

    public function assignedTo()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
