<?php

namespace App\Enums;

enum ActivityType: string
{
    case IssueCreated = 'issue_created';
    case IssueUpdated = 'issue_updated';
    case StatusChanged = 'status_changed';
    case AssigneeChanged = 'assignee_changed';
    case PriorityChanged = 'priority_changed';
    case CommentAdded = 'comment_added';
    case AttachmentAdded = 'attachment_added';
    case SubtaskCreated = 'subtask_created';
    case SubtaskCompleted = 'subtask_completed';
    case StoryPointsUpdated = 'story_points_updated';
    case EpicLinked = 'epic_linked';
    case TimeLogged = 'time_logged';

    public function label(): string
    {
        return match ($this) {
            self::IssueCreated => 'created this issue',
            self::IssueUpdated => 'updated this issue',
            self::StatusChanged => 'changed the status',
            self::AssigneeChanged => 'changed the assignee',
            self::PriorityChanged => 'changed the priority',
            self::CommentAdded => 'added a comment',
            self::AttachmentAdded => 'added an attachment',
            self::SubtaskCreated => 'created a subtask',
            self::SubtaskCompleted => 'completed a subtask',
            self::StoryPointsUpdated => 'updated story points',
            self::EpicLinked => 'linked an epic',
            self::TimeLogged => 'logged time',
        };
    }
}
