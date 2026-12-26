<?php

namespace App\Http\Controllers;

use App\Http\Requests\PostDeleteRequest;
use App\Services\PostService;
use Illuminate\Http\Request;
use App\Models\Post;

class PostController extends Controller
{
    protected PostService $postService;

    public function __construct(PostService $postService)
    {
        $this->postService = $postService;
        $this->middleware('auth');
        $this->middleware('operationCatch')->only(['post', 'del']);
    }

    public function list(Request $request)
    {
        $keyword = $request->input('keyword', '');
        $posts = $this->postService->list();
        $canSeeOwner = \Illuminate\Support\Facades\Gate::allows('super');

        $initialData = [
            'posts' => $posts->items(),
            'canSeeOwner' => $canSeeOwner,
            'createUrl' => route('post.edit'),
            'listUrl' => route('post.list'),
            'keyword' => $keyword,
            'pagination' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'total' => $posts->total(),
                'per_page' => $posts->perPage(),
            ],
        ];

        return view('posts.list', compact('initialData'));
    }

    public function edit($id = null)
    {
        // 这里公用一个接口，id是否为null判断是编辑还是新建
        // 编辑需要鉴权
        if ($id === null) {
            $post = [];
        } else {
            $post = $this->postService->get($id);
            $this->authorize('view', $post);
        }

        $initialData = [
            'id' => $id,
            'title' => old('title', $post ? $post->title : ''),
            'content' => old('content', $post ? $post->content : ''),
            'submitUrl' => route('post.post'),
            'backUrl' => route('post.list'),
            'isEdit' => $id !== null,
        ];

        return view('posts.edit', compact('initialData'));
    }

    public function post(Request $request)
    {
        $post = null;
        $postData = $request->post();
        if ($postData['id'] != null) {
            $post = $this->postService->get($postData['id']);
        } else {
            $post = Post::class;
        }

        $this->authorize('createOrUpdate', $post);
        $flag = $this->postService->createOrUpdate($post, $request->post());

        return redirect()->route('post.list')->with('message', $flag ? '操作成功' : '操作失败');
    }

    public function del(PostDeleteRequest $request, Post $post)
    {
        $flag = $this->postService->delete($post);

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $flag ? '删除成功' : '删除失败',
                'deleted' => $flag
            ]);
        }

        return redirect()->route('post.list')->with('message', $flag ? '删除成功' : '删除失败');
    }

    public function apiList(Request $request)
    {
        $posts = $this->postService->list();

        return response()->json([
            'posts' => $posts->items(),
            'pagination' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'total' => $posts->total(),
                'per_page' => $posts->perPage(),
            ]
        ]);
    }
}
