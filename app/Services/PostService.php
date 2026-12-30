<?php

namespace App\Services;

use App\Repositories\PostRepository;
use App\Repositories\PostRepositoryEloquent;
use App\Models\Post;
use Illuminate\Support\Facades\Auth;

class PostService
{
    /**
     * @var PostRepository 
     */
    protected $postRepository;

    public function __construct(PostRepositoryEloquent $postRepository)
    {
        $this->postRepository = $postRepository;
    }

    public function list()
    {
        return $this->postRepository->orderBy('created_at', 'desc')->paginate();
    }

    // 首页公开文章：不经过 PostListCriteria 的登录用户/权限过滤
    public function latest(int $perPage = 8)
    {
        return Post::query()
            ->leftJoin('users', 'posts.owner_id', '=', 'users.id')
            ->select('posts.*')
            ->addSelect('users.name as owner_name')
            ->orderByDesc('posts.created_at')
            ->paginate($perPage);
    }

    public function createOrUpdate(Post|string $post, $data = [])
    {
        if(is_string($post))
        {
            $post = new Post();
            $post->owner_id = Auth::user()->id;
        }

        $post->title = $data['title'];
        $post->content = $data['content'];

        return $post->save();
    }

    public function get(int|string $id)
    {
        return $this->postRepository->find($id);
    }

    public function delete($post)
    {
        return $this->postRepository->delete($post->id);
    }
}