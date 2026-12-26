@extends('layouts.app')

@section('content')
<div class="container">
    <div class="row justify-content-center">
        <div class="col-md-12">
            <div id="post-edit-root"></div>
        </div>
    </div>
</div>
<script type="application/json" id="post-edit-data">
@json($initialData)
</script>
@endsection
