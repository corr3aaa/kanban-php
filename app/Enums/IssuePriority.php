<?php

namespace App\Enums;

enum IssuePriority: string
{
    case Lowest = 'lowest';
    case Low = 'low';
    case Medium = 'medium';
    case High = 'high';
    case Highest = 'highest';

    public function label(): string
    {
        return match ($this) {
            self::Lowest => 'Lowest',
            self::Low => 'Low',
            self::Medium => 'Medium',
            self::High => 'High',
            self::Highest => 'Highest',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Lowest => '#94a3b8',
            self::Low => '#60a5fa',
            self::Medium => '#fbbf24',
            self::High => '#f97316',
            self::Highest => '#ef4444',
        };
    }
}
