import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ShoppingList } from '@/types';
import { format } from 'date-fns';

interface HistoryProps {
  lists: ShoppingList[];
}

export function History({ lists }: HistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shopping History</CardTitle>
      </CardHeader>
      <CardContent>
        {lists.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No shopping history yet.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lists.map((list) => (
                <TableRow key={list.id}>
                  <TableCell className="font-medium">
                    {format(new Date(list.createdAt), 'PPP')}
                  </TableCell>
                  <TableCell>
                    {list.items.length} items
                  </TableCell>
                  <TableCell>₹{list.totalAmount.toFixed(0)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">Completed</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
