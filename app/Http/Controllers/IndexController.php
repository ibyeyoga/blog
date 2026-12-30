<?php
namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Services\PostService;

class IndexController extends Controller
{
    public function index(PostService $postService){
        $posts = $postService->latest(4);

        return inertia('Index/Index', [
            'posts' => $posts->items(),
            'pagination' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'total' => $posts->total(),
                'per_page' => $posts->perPage(),
            ],
            'startYear' => 2013,
            'version' => app()->version(),
        ]);
    }
}