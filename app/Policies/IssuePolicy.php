<?php

namespace App\Policies;

use App\Enums\ProjectRole;
use App\Models\Issue;
use App\Models\User;

class IssuePolicy
{
    /**
     * Determine whether the user can view any issues in the project.
     */
    public function viewAny(User $user, Issue $issue): bool
    {
        return $issue->project->isMember($user);
    }

    /**
     * Determine whether the user can view the issue.
     */
    public function view(User $user, Issue $issue): bool
    {
        return $issue->project->isMember($user);
    }

    /**
     * Determine whether the user can create issues (checked at project level).
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the issue.
     */
    public function update(User $user, Issue $issue): bool
    {
        $role = $issue->project->memberRole($user);

        return $role !== null && $role->canCreateIssues();
    }

    /**
     * Determine whether the user can delete the issue.
     */
    public function delete(User $user, Issue $issue): bool
    {
        $role = $issue->project->memberRole($user);

        if ($role === null) {
            return false;
        }

        return $role === ProjectRole::Admin || $issue->reporter_id === $user->id;
    }
}
