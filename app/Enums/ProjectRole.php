<?php

namespace App\Enums;

enum ProjectRole: string
{
    case Admin = 'admin';
    case Member = 'member';
    case Viewer = 'viewer';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Member => 'Member',
            self::Viewer => 'Viewer',
        };
    }

    public function canCreateIssues(): bool
    {
        return $this !== self::Viewer;
    }

    public function canEditProject(): bool
    {
        return $this !== self::Viewer;
    }

    public function canManageMembers(): bool
    {
        return $this === self::Admin;
    }
}
