<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Account extends Model
{
    use HasFactory;

    public function transactions(){
        return $this->hasMany(Transaction::class, 'account', 'id');
    }

    public function services(){
        return $this->hasMany(Service::class);
    }
}
