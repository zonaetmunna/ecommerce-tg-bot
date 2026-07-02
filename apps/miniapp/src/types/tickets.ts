export interface ITickets {
  id: string;
  category: 'Billing' | 'Technical' | 'Support';
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Closed';
  title: string;
  date: string;
  newMessages?: number;
}
