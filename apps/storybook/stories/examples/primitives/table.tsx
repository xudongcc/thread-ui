import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/thread-ui/table";

export function TableExample() {
  return (
    <Table>
      <TableCaption>Active projects</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Project</TableHead>
          <TableHead>Members</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Studio</TableCell>
          <TableCell>12</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
