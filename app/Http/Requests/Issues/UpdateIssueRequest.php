<?php

namespace App\Http\Requests\Issues;

use App\Enums\IssuePriority;
use App\Enums\IssueType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

class UpdateIssueRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'type' => ['sometimes', 'required', new Enum(IssueType::class)],
            'priority' => ['sometimes', 'required', new Enum(IssuePriority::class)],
            'story_points' => ['nullable', 'integer', 'in:1,2,3,5,8,13,21'],
            'column_id' => ['nullable', 'exists:columns,id'],
            'assignee_id' => ['nullable', 'exists:users,id'],
            'epic_id' => ['nullable', 'exists:epics,id'],
        ];
    }
}
