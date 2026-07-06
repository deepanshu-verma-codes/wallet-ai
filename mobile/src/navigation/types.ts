export type RootStackParamList = {
  Landing: undefined;
  Auth: undefined;
  Dashboard: undefined;
  Camera: undefined;
  ManualEntry: undefined;
  ProfileSettings: undefined;
  TransactionReview: { id: string };
  AllTransactions: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
