import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";

actor {
  type ScoreEntry = {
    player : Text;
    score : Nat;
  };

  module ScoreEntry {
    public func compare(score1 : ScoreEntry, score2 : ScoreEntry) : Order.Order {
      Nat.compare(score2.score, score1.score);
    };
  };

  type Game = {
    name : Text;
    scores : [ScoreEntry];
  };

  module Game {
    public func compare(game1 : Game, game2 : Game) : Order.Order {
      Text.compare(game1.name, game2.name);
    };
  };

  let games = Map.empty<Text, Game>();

  public query ({ caller }) func getGame(gameName : Text) : async Game {
    switch (games.get(gameName)) {
      case (null) { Runtime.trap("Game does not exist. ") };
      case (?game) { game };
    };
  };

  public query func getAllGames() : async [Game] {
    games.values().toArray().sort();
  };

  public shared ({ caller }) func addGame(gameName : Text) : async () {
    if (games.containsKey(gameName)) { Runtime.trap("Game already exists. ") };
    let game : Game = {
      name = gameName;
      scores = [];
    };
    games.add(gameName, game);
  };

  public shared ({ caller }) func addScore(gameName : Text, playerName : Text, score : Nat) : async () {
    let game = switch (games.get(gameName)) {
      case (null) { Runtime.trap("Game does not exist. ") };
      case (?game) { game };
    };
    let scores = game.scores.concat([{
      player = playerName;
      score;
    }]);
    let newGame = {
      name = gameName;
      scores;
    };
    games.add(gameName, newGame);
  };

  public query ({ caller }) func getTopScores(gameName : Text) : async [ScoreEntry] {
    let game = switch (games.get(gameName)) {
      case (null) { Runtime.trap("Game does not exist. ") };
      case (?game) { game };
    };
    game.scores.values().toArray().sort().sliceToArray(0, 10);
  };
};
