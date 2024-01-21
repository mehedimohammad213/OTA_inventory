<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vendor extends Model
{
    use HasFactory;

    public function user(){
        return $this->belongsTo(User::class, 'addedBy', 'id');
    }
    
    public function services() {
        return $this->hasMany(Service::class);
    }

    public function transactions(){
        return $this->hasMany(Transaction::class, 'vendor', 'id');
    }

    public function visa_prices(){
        return $this->hasMany(VisaPrice::class, 'vendor', 'id');
    }
}
