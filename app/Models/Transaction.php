<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    

    protected $casts = [
        'tagged_services' => 'array',
        'issueDate' => 'date',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class, 'service', 'id');
    }

    public function client()
    {
        return $this->belongsTo(Client::class, 'client', 'id');
    }

    public function vendor()
    {
        return $this->belongsTo(Vendor::class, 'vendor', 'id');
    }

    public function account()
    {
        return $this->belongsTo(Account::class, 'account', 'id');
    }

    public function addedBy()
    {
        return $this->belongsTo(User::class, 'addedBy', 'id');
    }
    protected $fillable = [
    'group_id', 'type', 'subType', 'issueDate', 'debitAmount', 'creditAmount',
    'balance', 'status', 'refNo', 'mode', 'note', 'transactionDetails',
    'client', 'vendor', 'service', 'account', 'addedBy', 'tagged_services'
];
}