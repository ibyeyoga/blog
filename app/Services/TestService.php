<?php
namespace App\Services;

use Illuminate\Support\Facades\Redis;

class TestService
{
    public function test(){
        $res = Redis::lPush('list', 4);
        echo "" . $res ;
    }

    public function test2(){
        // $res = Redis::lPos('list', 4);
        $res = Redis::info();
        // $res = Redis::lRange('list', 0, -1);
        var_dump($res);
    }
}