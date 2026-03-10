<?php

namespace App\Http\Controllers\Projects;

use App\Http\Controllers\Controller;
use App\Http\Requests\Projects\UpdateMemberRoleRequest;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ProjectMemberController extends Controller
{
    public function store(Request $request, Project $project): RedirectResponse
    {
        $this->authorize('manageMembers', $project);

        $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'role' => ['required', 'in:admin,member,viewer'],
        ]);

        $user = User::where('email', $request->input('email'))->firstOrFail();

        if ($project->isMember($user)) {
            return back()->withErrors(['email' => 'User is already a member of this project.']);
        }

        ProjectMember::create([
            'project_id' => $project->id,
            'user_id' => $user->id,
            'role' => $request->input('role'),
        ]);

        return back()->with('success', 'Member added to project.');
    }

    public function update(UpdateMemberRoleRequest $request, Project $project, ProjectMember $member): RedirectResponse
    {
        $this->authorize('manageMembers', $project);

        // Prevent changing the owner's role
        if ($member->user_id === $project->owner_id) {
            return back()->withErrors(['role' => 'Cannot change the role of the project owner.']);
        }

        $member->update(['role' => $request->validated('role')]);

        return back()->with('success', 'Member role updated.');
    }

    public function destroy(Project $project, ProjectMember $member): RedirectResponse
    {
        $this->authorize('manageMembers', $project);

        // Prevent removing the owner
        if ($member->user_id === $project->owner_id) {
            return back()->withErrors(['member' => 'Cannot remove the project owner.']);
        }

        $member->delete();

        return back()->with('success', 'Member removed from project.');
    }
}
