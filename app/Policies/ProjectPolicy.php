<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    /**
     * Determine whether the user can view any models.
     * Any authenticated user can see the projects list.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     * Only project members (and the owner) can view a project.
     */
    public function view(User $user, Project $project): bool
    {
        return $project->isMember($user);
    }

    /**
     * Determine whether the user can create models.
     * Any authenticated user can create a project.
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the model.
     * Only Admin members can edit a project.
     */
    public function update(User $user, Project $project): bool
    {
        $role = $project->memberRole($user);

        return $role !== null && $role->canEditProject();
    }

    /**
     * Determine whether the user can delete the model.
     * Only the project owner or Admins can delete.
     */
    public function delete(User $user, Project $project): bool
    {
        return $project->owner_id === $user->id;
    }

    /**
     * Determine whether the user can manage project members.
     */
    public function manageMembers(User $user, Project $project): bool
    {
        $role = $project->memberRole($user);

        return $role !== null && $role->canManageMembers();
    }

    /**
     * Determine whether the user can archive the project.
     */
    public function archive(User $user, Project $project): bool
    {
        return $project->owner_id === $user->id;
    }
}
