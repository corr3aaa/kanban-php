<?php

namespace App\Enums;

enum IssueType: string
{
    case Task = 'task';
    case Bug = 'bug';
    case Story = 'story';
    case Epic = 'epic';

    public function label(): string
    {
        return match ($this) {
            self::Task => 'Task',
            self::Bug => 'Bug',
            self::Story => 'Story',
            self::Epic => 'Epic',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Task => '#4ade80',
            self::Bug => '#f87171',
            self::Story => '#60a5fa',
            self::Epic => '#a78bfa',
        };
    }
}
