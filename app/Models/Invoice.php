<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    protected $fillable = [
        'invoice_no',
        'name',
        'service_type',
        'total',
        'paid',
        'due',
        'tax',
        'other_charges',
        'payment_method',
        'transaction_id',
        'method_name',
        'details',
        'additional_info'
    ];

    public function services()
    {
        return $this->hasMany(Service::class, 'invoice_id');
    }
}
