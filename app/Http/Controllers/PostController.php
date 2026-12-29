<?php

namespace App\Http\Controllers;

use App\Http\Requests\PostDeleteRequest;
use App\Models\Post;
use App\Services\PostService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Requests\PostStoreRequest;

class PostController extends Controller
{
    protected PostService $postService;

    public function __construct(PostService $postService)
    {
        $this->postService = $postService;
        $this->middleware('auth')->except('show');
        $this->middleware('operationCatch')->only(['post', 'del']);
    }

    public function list(Request $request)
    {
        $posts = $this->postService->list();
        return Inertia::render('Post/List', [
            'posts' => $posts->items(),
            'canSeeOwner' => fn () => \Illuminate\Support\Facades\Gate::allows('super'),
            'createUrl'   => fn () => route('post.edit'),
            'keyword' => $request->input('keyword', ''),
            'pagination' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'total' => $posts->total(),
                'per_page' => $posts->perPage(),
            ],
        ]);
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

        return Inertia::render('Post/Edit', [
            'id' => $id,
            'title' => $post ? $post->title : '',
            'content' => $post ? $post->content : '',
            'submitUrl' => route('post.post'),
            'backUrl' => route('post.list'),
            'isEdit' => $id !== null,
        ]);
    }

    public function post(PostStoreRequest $request)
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
        return redirect()->route('post.list')->with('message', $flag ? '删除成功' : '删除失败');
    }

    public function show(Request $request, $id = -1) {
        $post = $this->postService->get($id);
        return Inertia::render('Post/Show', [
            'post' => $post,
            'isPreview' => $request->user() !== null && $request->boolean('preview'),
        ]);
    }
}
