# TaskLink Component

The TaskLink component is a replacement for the Next.js Link component that adds entries to the TaskManager when clicked. This allows you to control what appears in the TaskManager and set custom titles for tasks.

## Usage

```tsx
import TaskLink from "@/components/ui/TaskLink";

// Basic usage
<TaskLink path="/settings" title="Application Settings">
  Settings
</TaskLink>

// With dynamic path and title
<TaskLink 
  path={`/tenants/${tenantId}/edit`} 
  title={`Edit Tenant: ${tenantName}`}
>
  Edit Tenant
</TaskLink>

// With styling
<TaskLink 
  path="/users" 
  title="User Management" 
  className="text-blue-500 hover:underline"
>
  Manage Users
</TaskLink>

// Force opening in a new task even if the path is already open
<TaskLink 
  path="/dashboard" 
  title="Dashboard (New)" 
  openInNewTask={true}
>
  Open New Dashboard
</TaskLink>

// With custom onClick handler
<TaskLink 
  path="/reports" 
  title="Reports" 
  onClick={(e) => {
    console.log("Reports link clicked");
    // Additional logic here
  }}
>
  Reports
</TaskLink>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `path` | string | Required | The path to navigate to |
| `title` | string | Required | The title to display in the TaskManager |
| `children` | ReactNode | Required | The content of the link |
| `className` | string | `''` | Additional CSS classes to apply to the link |
| `onClick` | function | `undefined` | Additional onClick handler |
| `openInNewTask` | boolean | `false` | Force opening in a new task even if the path is already open |

## Integration with Dropdown Menus

TaskLink can be used with DropdownMenuItem components:

```tsx
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import TaskLink from "@/components/ui/TaskLink";

<DropdownMenu>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuContent>
    <TaskLink path="/edit" title="Edit Item">
      <DropdownMenuItem>Edit</DropdownMenuItem>
    </TaskLink>
    <TaskLink path="/delete" title="Delete Item">
      <DropdownMenuItem>Delete</DropdownMenuItem>
    </TaskLink>
  </DropdownMenuContent>
</DropdownMenu>
```

## How It Works

The TaskLink component:

1. Uses the Next.js Link component for navigation
2. Intercepts the click event to add the task to the TaskManager
3. Sets the `manuallyAdded` flag to true to prevent duplicate tasks
4. Navigates to the specified path

This allows for more control over what appears in the TaskManager and how it's displayed.