import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/thread-ui/card";

export default function Example() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Workspace</CardTitle>
        <CardDescription>Regional preferences</CardDescription>
        <CardAction>Active</CardAction>
      </CardHeader>
      <CardContent>Language: English</CardContent>
      <CardFooter>Time zone: UTC</CardFooter>
    </Card>
  );
}
