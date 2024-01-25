<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    public function service() {
        return $this->belongsTo(Service::class, 'service', 'id');;
    }

    public function client() {
        return $this->belongsTo(Client::class, 'client', 'id');;
    }

    public function vendor() {
        return $this->belongsTo(Vendor::class, 'vendor', 'id');;
    }

    public function account() {
        return $this->belongsTo(Account::class, 'account', 'id');;
    }

    public function addedBy() {
        return $this->belongsTo(User::class, 'addedBy', 'id');;
    }
}
