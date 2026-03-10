import type { User } from './auth';

// Enums (mirror PHP enums)
export type IssueType = 'task' | 'bug' | 'story' | 'epic';
export type IssuePriority = 'lowest' | 'low' | 'medium' | 'high' | 'highest';
export type ProjectRole = 'admin' | 'member' | 'viewer';
export type ActivityType =
    | 'issue_created'
    | 'issue_updated'
    | 'status_changed'
    | 'assignee_changed'
    | 'priority_changed'
    | 'comment_added'
    | 'attachment_added'
    | 'subtask_created'
    | 'subtask_completed'
    | 'story_points_updated'
    | 'epic_linked'
    | 'time_logged';

// Project
export type Project = {
    id: number;
    name: string;
    key: string;
    description: string | null;
    color: string | null;
    owner_id: number;
    is_archived: boolean;
    created_at: string;
    updated_at: string;
    owner?: User;
    members?: User[];
    project_members?: ProjectMember[];
    board?: Board;
    epics?: Epic[];
    issues_count?: number;
    open_issues_count?: number;
};

export type ProjectMember = {
    id: number;
    project_id: number;
    user_id: number;
    role: ProjectRole;
    created_at: string;
    updated_at: string;
    user?: User;
};

// Board & Columns
export type Board = {
    id: number;
    project_id: number;
    name: string;
    created_at: string;
    updated_at: string;
    columns?: Column[];
};

export type Column = {
    id: number;
    board_id: number;
    name: string;
    position: number;
    color: string | null;
    is_done_column: boolean;
    created_at: string;
    updated_at: string;
    issues?: Issue[];
};

// Epic
export type Epic = {
    id: number;
    project_id: number;
    name: string;
    description: string | null;
    color: string | null;
    start_date: string | null;
    due_date: string | null;
    created_at: string;
    updated_at: string;
    issues?: Issue[];
    issues_count?: number;
};

// Issue
export type Issue = {
    id: number;
    project_id: number;
    column_id: number | null;
    epic_id: number | null;
    reporter_id: number;
    assignee_id: number | null;
    title: string;
    description: string | null;
    type: IssueType;
    priority: IssuePriority;
    story_points: number | null;
    position: number;
    resolved_at: string | null;
    created_at: string;
    updated_at: string;
    // relationships
    project?: Project;
    column?: Column;
    epic?: Epic;
    reporter?: User;
    assignee?: User | null;
    subtasks?: Subtask[];
    comments?: Comment[];
    attachments?: Attachment[];
    activity_logs?: ActivityLog[];
    time_logs?: TimeLog[];
};

// Subtask
export type Subtask = {
    id: number;
    issue_id: number;
    assignee_id: number | null;
    title: string;
    is_completed: boolean;
    created_at: string;
    updated_at: string;
    assignee?: User | null;
};

// Comment
export type Comment = {
    id: number;
    issue_id: number;
    user_id: number;
    body: string;
    created_at: string;
    updated_at: string;
    user?: User;
};

// Attachment
export type Attachment = {
    id: number;
    issue_id: number;
    user_id: number;
    filename: string;
    path: string;
    disk: string;
    size: number;
    mime_type: string;
    created_at: string;
    updated_at: string;
    user?: User;
    url?: string;
};

// Activity Log
export type ActivityLog = {
    id: number;
    issue_id: number;
    user_id: number;
    type: ActivityType;
    description: string;
    created_at: string;
    updated_at: string;
    user?: User;
    issue?: Issue;
};

// Time Log
export type TimeLog = {
    id: number;
    issue_id: number;
    user_id: number;
    minutes: number;
    description: string | null;
    logged_date: string;
    created_at: string;
    updated_at: string;
    user?: User;
};
