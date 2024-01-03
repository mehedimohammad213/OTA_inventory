<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory;

    public function client() {
        return $this->belongsTo(Client::class, 'client', 'id');;
    }

    public function vendor() {
        return $this->belongsTo(Vendor::class, 'details->vendor', 'id');;
    }

    public function user(){
        return $this->belongsTo(User::class, 'addedBy', 'id');;
    }
}
