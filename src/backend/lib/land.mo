import List "mo:core/List";
import LandTypes "../types/land";
import Common "../types/common";

module {
  // 90 days in nanoseconds (90 * 24 * 60 * 60 * 1_000_000_000)
  let ninetyDaysNs : Int = 7_776_000_000_000_000;

  public func createParcel(
    parcels : List.List<LandTypes.LandParcel>,
    nextId : Nat,
    input : LandTypes.CreateLandParcelInput,
    now : Common.Timestamp,
  ) : (LandTypes.LandParcel, Nat) {
    let initialHistory : LandTypes.OwnershipRecord = {
      ownerName = input.ownerName;
      aadhaar = input.ownerAadhaar;
      fromDate = now;
      toDate = null;
      transferredBy = null;
      notes = "Initial registration";
    };
    let parcel : LandTypes.LandParcel = {
      id = nextId;
      surveyNumber = input.surveyNumber;
      village = input.village;
      district = input.district;
      state = input.state;
      areaHectares = input.areaHectares;
      currentOwnerName = input.ownerName;
      currentOwnerAadhaar = input.ownerAadhaar;
      declaredValue = input.declaredValue;
      fraudRisk = #Low;
      status = #Active;
      createdAt = now;
      updatedAt = now;
      ownershipHistory = [initialHistory];
    };
    parcels.add(parcel);
    (parcel, nextId + 1)
  };

  public func updateParcel(
    parcels : List.List<LandTypes.LandParcel>,
    input : LandTypes.UpdateLandParcelInput,
    now : Common.Timestamp,
  ) : ?LandTypes.LandParcel {
    var result : ?LandTypes.LandParcel = null;
    parcels.mapInPlace(
      func(p) {
        if (p.id == input.id) {
          let updated : LandTypes.LandParcel = {
            p with
            village = switch (input.village) { case (?v) v; case null p.village };
            district = switch (input.district) { case (?d) d; case null p.district };
            state = switch (input.state) { case (?s) s; case null p.state };
            areaHectares = switch (input.areaHectares) { case (?a) a; case null p.areaHectares };
            declaredValue = switch (input.declaredValue) { case (?v) v; case null p.declaredValue };
            status = switch (input.status) { case (?s) s; case null p.status };
            updatedAt = now;
          };
          result := ?updated;
          updated
        } else { p }
      }
    );
    result
  };

  public func getParcel(
    parcels : List.List<LandTypes.LandParcel>,
    id : Nat,
  ) : ?LandTypes.LandParcel {
    parcels.find(func(p) { p.id == id })
  };

  public func getParcelBySurveyNumber(
    parcels : List.List<LandTypes.LandParcel>,
    surveyNumber : Common.SurveyNumber,
  ) : ?LandTypes.LandParcel {
    parcels.find(func(p) { p.surveyNumber == surveyNumber })
  };

  public func listParcels(
    parcels : List.List<LandTypes.LandParcel>,
  ) : [LandTypes.LandParcel] {
    parcels.toArray()
  };

  public func searchByOwner(
    parcels : List.List<LandTypes.LandParcel>,
    ownerName : Text,
  ) : [LandTypes.LandParcel] {
    let lower = ownerName.toLower();
    parcels.filter(func(p) { p.currentOwnerName.toLower().contains(#text lower) }).toArray()
  };

  public func searchBySurveyNumber(
    parcels : List.List<LandTypes.LandParcel>,
    surveyNumber : Text,
  ) : [LandTypes.LandParcel] {
    let lower = surveyNumber.toLower();
    parcels.filter(func(p) { p.surveyNumber.toLower().contains(#text lower) }).toArray()
  };

  public func applyOwnershipTransfer(
    parcels : List.List<LandTypes.LandParcel>,
    surveyNumber : Common.SurveyNumber,
    newOwnerName : Text,
    newOwnerAadhaar : Common.AadhaarNumber,
    officerId : Common.OfficerId,
    notes : Text,
    now : Common.Timestamp,
  ) : ?LandTypes.LandParcel {
    var result : ?LandTypes.LandParcel = null;
    parcels.mapInPlace(
      func(p) {
        if (p.surveyNumber == surveyNumber) {
          // Close open history entries
          let updatedHistory = p.ownershipHistory.map(
            func(h) {
              if (h.toDate == null) {
                { h with toDate = ?now; transferredBy = ?officerId }
              } else { h }
            }
          );
          let newRecord : LandTypes.OwnershipRecord = {
            ownerName = newOwnerName;
            aadhaar = newOwnerAadhaar;
            fromDate = now;
            toDate = null;
            transferredBy = ?officerId;
            notes = notes;
          };
          let updated : LandTypes.LandParcel = {
            p with
            currentOwnerName = newOwnerName;
            currentOwnerAadhaar = newOwnerAadhaar;
            status = #Active;
            ownershipHistory = updatedHistory.concat([newRecord]);
            updatedAt = now;
          };
          result := ?updated;
          updated
        } else { p }
      }
    );
    result
  };

  // Count how many transfers a given officer has been assigned to (approved)
  func countOfficerApprovals(
    transfers : List.List<{ surveyNumber : Common.SurveyNumber; requestedAt : Common.Timestamp; verifierId : ?Common.OfficerId }>,
    officerId : Common.OfficerId,
  ) : Nat {
    transfers.foldLeft(
      0,
      func(acc : Nat, t : { surveyNumber : Common.SurveyNumber; requestedAt : Common.Timestamp; verifierId : ?Common.OfficerId }) : Nat {
        switch (t.verifierId) {
          case (?oid) { if (oid == officerId) acc + 1 else acc };
          case null acc;
        }
      }
    )
  };

  public func computeFraudScore(
    parcels : List.List<LandTypes.LandParcel>,
    transfers : List.List<{ surveyNumber : Common.SurveyNumber; requestedAt : Common.Timestamp; verifierId : ?Common.OfficerId }>,
    surveyNumber : Common.SurveyNumber,
    now : Common.Timestamp,
  ) : Common.FraudRisk {
    // Rule 1: HIGH — same parcel transferred >2 times within 90 days
    let recentCount = transfers.foldLeft(
      0,
      func(acc : Nat, t : { surveyNumber : Common.SurveyNumber; requestedAt : Common.Timestamp; verifierId : ?Common.OfficerId }) : Nat {
        if (t.surveyNumber == surveyNumber and (now - t.requestedAt) <= ninetyDaysNs) acc + 1
        else acc
      }
    );
    if (recentCount > 2) {
      return #High;
    };

    // Rule 2: HIGH — same officer approved >3 transfers total
    var officerFlagged = false;
    transfers.forEach(func(t : { surveyNumber : Common.SurveyNumber; requestedAt : Common.Timestamp; verifierId : ?Common.OfficerId }) {
      switch (t.verifierId) {
        case (?oid) {
          if (countOfficerApprovals(transfers, oid) > 3) {
            officerFlagged := true;
          };
        };
        case null {};
      }
    });
    if (officerFlagged) {
      return #High;
    };

    // Rule 3: MEDIUM — same owner name appears on >1 parcel
    let parcelOpt = parcels.find(func(p : LandTypes.LandParcel) : Bool { p.surveyNumber == surveyNumber });
    switch (parcelOpt) {
      case (?p) {
        let dupOwnerCount = parcels.foldLeft(
          0,
          func(acc : Nat, p2 : LandTypes.LandParcel) : Nat {
            if (p2.currentOwnerName == p.currentOwnerName and p2.surveyNumber != surveyNumber) acc + 1
            else acc
          }
        );
        if (dupOwnerCount > 0) {
          return #Medium;
        };

        // Rule 4: MEDIUM — multiple rapid transfers suggest value manipulation
        if (recentCount > 1) {
          return #Medium;
        };
      };
      case null {};
    };

    #Low
  };

  public func refreshFraudScores(
    parcels : List.List<LandTypes.LandParcel>,
    transfers : List.List<{ surveyNumber : Common.SurveyNumber; requestedAt : Common.Timestamp; verifierId : ?Common.OfficerId }>,
    now : Common.Timestamp,
  ) : () {
    parcels.mapInPlace(
      func(p : LandTypes.LandParcel) : LandTypes.LandParcel {
        let score = computeFraudScore(parcels, transfers, p.surveyNumber, now);
        { p with fraudRisk = score; updatedAt = now }
      }
    );
  };

  public func countFlagged(parcels : List.List<LandTypes.LandParcel>) : Nat {
    parcels.foldLeft(
      0,
      func(acc : Nat, p : LandTypes.LandParcel) : Nat {
        switch (p.fraudRisk) {
          case (#High) acc + 1;
          case (#Medium) acc + 1;
          case (#Low) acc;
        }
      }
    )
  };

  public func seedSampleData(
    parcels : List.List<LandTypes.LandParcel>,
    nextId : Nat,
    now : Common.Timestamp,
  ) : Nat {
    let day : Int = 24 * 60 * 60 * 1_000_000_000;

    // (surveyNum, village, district, state, area, owner, aadhaar, value, ageInDays, risk)
    let samples : [(Text, Text, Text, Text, Float, Text, Text, Nat, Int, Common.FraudRisk)] = [
      ("SR-2024-001", "Rampur",       "Barabanki", "Uttar Pradesh", 1.25, "Ramesh Kumar Yadav",    "4532-1234-5678", 250000, 365, #Low),
      ("SR-2024-002", "Banshapur",    "Barabanki", "Uttar Pradesh", 0.75, "Savitri Devi Singh",    "3421-5678-9012", 180000, 300, #Medium),
      ("SR-2024-003", "Kursi",        "Barabanki", "Uttar Pradesh", 2.10, "Mohammad Irfan Khan",   "6789-1234-5678", 420000, 250, #Low),
      ("SR-2024-004", "Malihabad",    "Lucknow",   "Uttar Pradesh", 0.50, "Sunita Verma",          "5432-9876-5432", 150000, 200, #High),
      ("SR-2024-005", "Kakori",       "Lucknow",   "Uttar Pradesh", 3.00, "Jagdish Prasad Tiwari", "7890-2345-6789", 600000, 150, #Low),
      ("SR-2024-006", "Nawabganj",    "Barabanki", "Uttar Pradesh", 1.80, "Meera Bai Patel",       "2345-6789-0123", 360000, 100, #Medium),
      ("SR-2024-007", "Sitapur Road", "Lucknow",   "Uttar Pradesh", 0.90, "Arvind Kumar Dubey",    "8901-3456-7890", 270000, 60,  #Low),
      ("SR-2024-008", "Ramnagar",     "Barabanki", "Uttar Pradesh", 1.50, "Phool Kumari Chauhan",  "1234-5678-9012", 300000, 30,  #High),
    ];

    var id = nextId;
    for ((surveyNum, village, district, state, area, owner, aadhaar, value, ageDays, risk) in samples.values()) {
      let createdAt = now - (ageDays * day);
      let hist : LandTypes.OwnershipRecord = {
        ownerName = owner;
        aadhaar = aadhaar;
        fromDate = createdAt;
        toDate = null;
        transferredBy = null;
        notes = "Initial registration";
      };
      let parcel : LandTypes.LandParcel = {
        id = id;
        surveyNumber = surveyNum;
        village = village;
        district = district;
        state = state;
        areaHectares = area;
        currentOwnerName = owner;
        currentOwnerAadhaar = aadhaar;
        declaredValue = value;
        fraudRisk = risk;
        status = #Active;
        createdAt = createdAt;
        updatedAt = createdAt;
        ownershipHistory = [hist];
      };
      parcels.add(parcel);
      id += 1;
    };
    id
  };
};
