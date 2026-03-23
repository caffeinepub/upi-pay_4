import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Array "mo:core/Array";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type UserProfile = {
    displayName : Text;
    upiId : Text;
    balance : Float;
    transactionIds : [TransactionId];
  };

  type Transaction = {
    id : TransactionId;
    amount : Float;
    counterpartyUpiId : Text;
    transactionType : {
      #sent;
      #received;
    };
    timestamp : Int;
    status : {
      #success;
      #failed;
    };
    senderUpiId : Text;
    recipientUpiId : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let upiIdToPrincipal = Map.empty<Text, Principal>();

  type TransactionId = Nat;
  var nextTransactionId : TransactionId = 0;

  let transactions = Map.empty<TransactionId, Transaction>();

  module Transaction {
    public func compare(t1 : Transaction, t2 : Transaction) : Order.Order {
      Int.compare(t2.timestamp, t1.timestamp);
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func createOrUpdateUpiId(displayName : Text, upiId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create or update UPI ID");
    };

    if (upiId.trimEnd(#text("upi")).trimEnd(#char('@')) == "") {
      Runtime.trap("Invalid UPI ID format. Must end with @upi");
    };

    if (upiIdToPrincipal.containsKey(upiId)) {
      let existingUser = upiIdToPrincipal.get(upiId);
      switch (existingUser) {
        case (null) { Runtime.trap("UPI ID mapping not found, but exists in map") };
        case (?principal) {
          if (principal != caller) {
            Runtime.trap("UPI ID already taken");
          };
        };
      };
    };

    switch (userProfiles.get(caller)) {
      case (null) {
        let newProfile : UserProfile = {
          displayName;
          upiId;
          balance = 1000.0;
          transactionIds = [];
        };
        userProfiles.add(caller, newProfile);
      };
      case (?profile) {
        if (profile.upiId != "") {
          upiIdToPrincipal.remove(profile.upiId);
        };
        let updatedProfile : UserProfile = {
          displayName;
          upiId;
          balance = profile.balance;
          transactionIds = profile.transactionIds;
        };
        userProfiles.add(caller, updatedProfile);
      };
    };
    upiIdToPrincipal.add(upiId, caller);
  };

  public query ({ caller }) func getUserByUpiId(upiId : Text) : async ?UserProfile {
    if (upiId == "") { return null };
    switch (upiIdToPrincipal.get(upiId)) {
      case (null) { null };
      case (?principal) { userProfiles.get(principal) };
    };
  };

  public shared ({ caller }) func sendMoney(recipientUpiId : Text, amount : Float) : async TransactionId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send money");
    };

    if (amount <= 0.0) { Runtime.trap("Amount must be positive") };

    let senderProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Sender profile not found") };
      case (?p) { p };
    };

    if (senderProfile.upiId == "" or recipientUpiId == "") {
      Runtime.trap("Invalid UPI ID");
    };

    if (senderProfile.balance < amount) {
      Runtime.trap("Insufficient balance");
    };

    let recipientPrincipal = switch (upiIdToPrincipal.get(recipientUpiId)) {
      case (null) { Runtime.trap("Recipient not found") };
      case (?p) { p };
    };

    let timestamp = Time.now();
    let transactionId = nextTransactionId;
    nextTransactionId += 1;

    let successTransaction : Transaction = {
      id = transactionId;
      amount;
      counterpartyUpiId = recipientUpiId;
      transactionType = #sent;
      timestamp;
      status = #success;
      senderUpiId = senderProfile.upiId;
      recipientUpiId;
    };

    transactions.add(transactionId, successTransaction);

    let senderProfileUpdated : UserProfile = {
      displayName = senderProfile.displayName;
      upiId = senderProfile.upiId;
      balance = senderProfile.balance - amount;
      transactionIds = senderProfile.transactionIds.concat([transactionId]);
    };

    userProfiles.add(caller, senderProfileUpdated);

    let recipientProfile = switch (userProfiles.get(recipientPrincipal)) {
      case (null) { Runtime.trap("Recipient profile not found") };
      case (?p) { p };
    };

    let recipientTransactionId = nextTransactionId;
    nextTransactionId += 1;

    let recipientTransaction : Transaction = {
      id = recipientTransactionId;
      amount;
      counterpartyUpiId = senderProfile.upiId;
      transactionType = #received;
      timestamp;
      status = #success;
      senderUpiId = senderProfile.upiId;
      recipientUpiId;
    };

    transactions.add(recipientTransactionId, recipientTransaction);

    let recipientProfileUpdated : UserProfile = {
      displayName = recipientProfile.displayName;
      upiId = recipientProfile.upiId;
      balance = recipientProfile.balance + amount;
      transactionIds = recipientProfile.transactionIds.concat([recipientTransactionId]);
    };

    userProfiles.add(recipientPrincipal, recipientProfileUpdated);

    transactionId;
  };

  public query ({ caller }) func getTransactionById(transactionId : TransactionId) : async ?Transaction {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };

    let transaction = transactions.get(transactionId);

    switch (transaction) {
      case (null) { null };
      case (?trans) {
        // Verify ownership: caller must be involved in this transaction
        let callerProfile = switch (userProfiles.get(caller)) {
          case (null) { Runtime.trap("User profile not found") };
          case (?p) { p };
        };

        let isOwner = trans.senderUpiId == callerProfile.upiId or trans.recipientUpiId == callerProfile.upiId;
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);

        if (not isOwner and not isAdmin) {
          Runtime.trap("Unauthorized: Can only view your own transactions");
        };

        ?trans;
      };
    };
  };

  public query ({ caller }) func getAllTransactions() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };

    let userProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?p) { p };
    };

    let userTransactions = userProfile.transactionIds.map(func(id) { transactions.get(id) }).filter(
      func(t) {
        switch (t) {
          case (null) { false };
          case (_) { true };
        };
      }
    ).map(
      func(t) {
        switch (t) {
          case (?trans) { trans };
          case (null) { Runtime.trap("Transaction not found") };
        };
      }
    );
    userTransactions.sort();
  };

  public query ({ caller }) func getDashboardData() : async {
    balance : Float;
    recentTransactions : [Transaction];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard data");
    };

    let userProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?p) { p };
    };

    let userTransactions = userProfile.transactionIds.map(func(id) { transactions.get(id) }).filter(
      func(t) {
        switch (t) {
          case (null) { false };
          case (_) { true };
        };
      }
    ).map(
      func(t) {
        switch (t) {
          case (?trans) { trans };
          case (null) { Runtime.trap("Transaction not found") };
        };
      }
    ).sort();

    let recentTransactions = userTransactions.sliceToArray(
      0,
      if (userTransactions.size() < 5) { userTransactions.size() } else {
        5;
      },
    );

    {
      balance = userProfile.balance;
      recentTransactions;
    };
  };
};
