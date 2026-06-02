import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

type GameType = "memory" | "sequence" | "math" | null;

interface GameCard {
  id: number;
  symbol: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const SYMBOLS = ["a", "b", "c", "d", "e", "f", "g", "h"];

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

function MemoryGame({ onBack, theme }: { onBack: () => void; theme: any }) {
  const [cards, setCards] = useState<GameCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);

  const initializeGame = useCallback(() => {
    const symbols = SYMBOLS.slice(0, 6);
    const paired = [...symbols, ...symbols];
    const shuffled = shuffleArray(paired);
    const gameCards: GameCard[] = shuffled.map((symbol, index) => ({
      id: index,
      symbol,
      isFlipped: false,
      isMatched: false,
    }));
    setCards(gameCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setGameComplete(false);
  }, []);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  const handleCardPress = (cardId: number) => {
    if (flippedCards.length === 2) return;
    if (cards[cardId].isMatched || cards[cardId].isFlipped) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setCards(prevCards => {
      const newCards = prevCards.map((card, idx) =>
        idx === cardId ? { ...card, isFlipped: true } : card
      );
      return newCards;
    });

    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      const firstSymbol = cards[first].symbol;
      const secondSymbol = cards[second].symbol;
      
      if (firstSymbol === secondSymbol) {
        setTimeout(() => {
          setCards(prevCards => 
            prevCards.map((card, idx) =>
              idx === first || idx === second ? { ...card, isMatched: true } : card
            )
          );
          setFlippedCards([]);
          setMatches(m => {
            const newMatches = m + 1;
            if (newMatches === 6) {
              setGameComplete(true);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            return newMatches;
          });
        }, 500);
      } else {
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map((card, idx) =>
              idx === first || idx === second ? { ...card, isFlipped: false } : card
            )
          );
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  return (
    <View style={styles.gameContainer}>
      <View style={styles.gameHeader}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={theme.textPrimary} />
        </Pressable>
        <ThemedText type="h3">Memory Match</ThemedText>
        <Pressable onPress={initializeGame} style={styles.resetButton}>
          <Feather name="refresh-cw" size={20} color={theme.primary} />
        </Pressable>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBadge, { backgroundColor: theme.primary + "20" }]}>
          <ThemedText type="caption">Moves: {moves}</ThemedText>
        </View>
        <View style={[styles.statBadge, { backgroundColor: theme.success + "20" }]}>
          <ThemedText type="caption">Matches: {matches}/6</ThemedText>
        </View>
      </View>

      {gameComplete ? (
        <View style={[styles.completionCard, { backgroundColor: theme.success + "20" }]}>
          <Feather name="award" size={48} color={theme.success} />
          <ThemedText type="h3" style={{ marginTop: Spacing.md }}>Great Job!</ThemedText>
          <ThemedText type="body" secondary style={{ marginTop: Spacing.sm, textAlign: "center" }}>
            You completed the game in {moves} moves
          </ThemedText>
          <Pressable 
            style={[styles.playAgainButton, { backgroundColor: theme.primary }]}
            onPress={initializeGame}
          >
            <ThemedText type="body" style={{ color: "#FFFFFF" }}>Play Again</ThemedText>
          </Pressable>
        </View>
      ) : (
        <View style={styles.cardGrid}>
          {cards.map((card) => (
            <Pressable
              key={card.id}
              style={[
                styles.memoryCard,
                { backgroundColor: card.isFlipped || card.isMatched ? theme.primary : theme.backgroundDefault },
                card.isMatched && { backgroundColor: theme.success },
              ]}
              onPress={() => handleCardPress(card.id)}
            >
              {(card.isFlipped || card.isMatched) ? (
                <ThemedText type="h2" style={{ color: "#FFFFFF" }}>
                  {card.symbol.toUpperCase()}
                </ThemedText>
              ) : (
                <Feather name="help-circle" size={24} color={theme.textSecondary} />
              )}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

function SequenceGame({ onBack, theme }: { onBack: () => void; theme: any }) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [isShowingSequence, setIsShowingSequence] = useState(false);
  const [activeButton, setActiveButton] = useState<number | null>(null);
  const [level, setLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const generateSequence = useCallback((length: number) => {
    const newSequence: number[] = [];
    for (let i = 0; i < length; i++) {
      newSequence.push(Math.floor(Math.random() * 4));
    }
    return newSequence;
  }, []);

  const showSequence = useCallback(async (seq: number[]) => {
    setIsShowingSequence(true);
    for (let i = 0; i < seq.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setActiveButton(seq[i]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await new Promise(resolve => setTimeout(resolve, 400));
      setActiveButton(null);
    }
    setIsShowingSequence(false);
  }, []);

  const startGame = useCallback(() => {
    const newSequence = generateSequence(3);
    setSequence(newSequence);
    setUserSequence([]);
    setLevel(1);
    setGameOver(false);
    setScore(0);
    showSequence(newSequence);
  }, [generateSequence, showSequence]);

  useEffect(() => {
    startGame();
  }, []);

  const handleButtonPress = (buttonIndex: number) => {
    if (isShowingSequence || gameOver) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newUserSequence = [...userSequence, buttonIndex];
    setUserSequence(newUserSequence);

    const currentIndex = newUserSequence.length - 1;
    if (sequence[currentIndex] !== buttonIndex) {
      setGameOver(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (newUserSequence.length === sequence.length) {
      const newScore = score + level * 10;
      setScore(newScore);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      setTimeout(() => {
        const newLevel = level + 1;
        setLevel(newLevel);
        const newSequence = generateSequence(3 + newLevel - 1);
        setSequence(newSequence);
        setUserSequence([]);
        showSequence(newSequence);
      }, 1000);
    }
  };

  const BUTTON_COLORS = ["#E74C3C", "#3498DB", "#2ECC71", "#F39C12"];

  return (
    <View style={styles.gameContainer}>
      <View style={styles.gameHeader}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={theme.textPrimary} />
        </Pressable>
        <ThemedText type="h3">Sequence Memory</ThemedText>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBadge, { backgroundColor: theme.primary + "20" }]}>
          <ThemedText type="caption">Level: {level}</ThemedText>
        </View>
        <View style={[styles.statBadge, { backgroundColor: theme.gold + "20" }]}>
          <ThemedText type="caption">Score: {score}</ThemedText>
        </View>
      </View>

      {gameOver ? (
        <View style={[styles.completionCard, { backgroundColor: theme.error + "20" }]}>
          <Feather name="x-circle" size={48} color={theme.error} />
          <ThemedText type="h3" style={{ marginTop: Spacing.md }}>Game Over</ThemedText>
          <ThemedText type="body" secondary style={{ marginTop: Spacing.sm, textAlign: "center" }}>
            You reached level {level} with a score of {score}
          </ThemedText>
          <Pressable 
            style={[styles.playAgainButton, { backgroundColor: theme.primary }]}
            onPress={startGame}
          >
            <ThemedText type="body" style={{ color: "#FFFFFF" }}>Try Again</ThemedText>
          </Pressable>
        </View>
      ) : (
        <>
          <ThemedText type="body" secondary style={{ textAlign: "center", marginBottom: Spacing.lg }}>
            {isShowingSequence ? "Watch the sequence..." : "Repeat the pattern"}
          </ThemedText>
          <View style={styles.sequenceGrid}>
            {BUTTON_COLORS.map((color, index) => (
              <Pressable
                key={index}
                style={[
                  styles.sequenceButton,
                  { backgroundColor: color },
                  activeButton === index && { opacity: 1, transform: [{ scale: 1.1 }] },
                  activeButton !== index && { opacity: 0.6 },
                ]}
                onPress={() => handleButtonPress(index)}
                disabled={isShowingSequence}
              />
            ))}
          </View>
        </>
      )}
    </View>
  );
}

function MathGame({ onBack, theme }: { onBack: () => void; theme: any }) {
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [operator, setOperator] = useState<"+" | "-" | "x">("+");
  const [options, setOptions] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const generateProblem = useCallback(() => {
    const ops: ("+" | "-" | "x")[] = ["+", "-", "x"];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let n1: number, n2: number, answer: number;

    if (op === "x") {
      n1 = Math.floor(Math.random() * 10) + 1;
      n2 = Math.floor(Math.random() * 10) + 1;
      answer = n1 * n2;
    } else if (op === "-") {
      n1 = Math.floor(Math.random() * 50) + 10;
      n2 = Math.floor(Math.random() * n1);
      answer = n1 - n2;
    } else {
      n1 = Math.floor(Math.random() * 50) + 1;
      n2 = Math.floor(Math.random() * 50) + 1;
      answer = n1 + n2;
    }

    const wrongAnswers: number[] = [];
    while (wrongAnswers.length < 3) {
      const wrong = answer + (Math.floor(Math.random() * 20) - 10);
      if (wrong !== answer && wrong > 0 && !wrongAnswers.includes(wrong)) {
        wrongAnswers.push(wrong);
      }
    }

    const allOptions = shuffleArray([answer, ...wrongAnswers]);

    setNum1(n1);
    setNum2(n2);
    setOperator(op);
    setOptions(allOptions);
    setFeedback(null);
  }, []);

  useEffect(() => {
    generateProblem();
  }, [generateProblem]);

  const getAnswer = () => {
    switch (operator) {
      case "+": return num1 + num2;
      case "-": return num1 - num2;
      case "x": return num1 * num2;
    }
  };

  const handleAnswer = (selected: number) => {
    const correct = getAnswer();
    if (selected === correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore(s => s + 10 + streak * 2);
      setStreak(s => s + 1);
      setFeedback("correct");
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setStreak(0);
      setFeedback("wrong");
    }

    setTimeout(() => {
      generateProblem();
    }, 800);
  };

  return (
    <View style={styles.gameContainer}>
      <View style={styles.gameHeader}>
        <Pressable onPress={onBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={theme.textPrimary} />
        </Pressable>
        <ThemedText type="h3">Quick Math</ThemedText>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBadge, { backgroundColor: theme.gold + "20" }]}>
          <ThemedText type="caption">Score: {score}</ThemedText>
        </View>
        <View style={[styles.statBadge, { backgroundColor: theme.primary + "20" }]}>
          <Feather name="zap" size={12} color={theme.gold} />
          <ThemedText type="caption" style={{ marginLeft: 4 }}>Streak: {streak}</ThemedText>
        </View>
      </View>

      <View style={[
        styles.mathProblem, 
        { backgroundColor: theme.backgroundDefault },
        feedback === "correct" && { backgroundColor: theme.success + "30" },
        feedback === "wrong" && { backgroundColor: theme.error + "30" },
      ]}>
        <ThemedText type="h1">
          {num1} {operator} {num2} = ?
        </ThemedText>
      </View>

      <View style={styles.optionsGrid}>
        {options.map((option, index) => (
          <Pressable
            key={index}
            style={[styles.optionButton, { backgroundColor: theme.primary }]}
            onPress={() => handleAnswer(option)}
          >
            <ThemedText type="h3" style={{ color: "#FFFFFF" }}>{option}</ThemedText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function BrainGamesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const [activeGame, setActiveGame] = useState<GameType>(null);

  const handleGameSelect = (game: GameType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveGame(game);
  };

  if (activeGame === "memory") {
    return <MemoryGame onBack={() => setActiveGame(null)} theme={theme} />;
  }
  if (activeGame === "sequence") {
    return <SequenceGame onBack={() => setActiveGame(null)} theme={theme} />;
  }
  if (activeGame === "math") {
    return <MathGame onBack={() => setActiveGame(null)} theme={theme} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <ThemedText type="h2">Brain Games</ThemedText>
      <ThemedText type="body" secondary style={{ marginTop: Spacing.xs }}>
        Keep your mind sharp with daily cognitive exercises
      </ThemedText>

      <View style={[styles.benefitsCard, { backgroundColor: theme.primary + "15", borderColor: theme.primary }]}>
        <Feather name="cpu" size={24} color={theme.primary} />
        <View style={styles.benefitsContent}>
          <ThemedText type="body" style={{ fontWeight: "600" }}>Why Brain Games Matter</ThemedText>
          <ThemedText type="caption" secondary style={{ marginTop: Spacing.xs }}>
            Regular mental exercise can help maintain cognitive function, improve memory, and potentially reduce the risk of cognitive decline as we age.
          </ThemedText>
        </View>
      </View>

      <ThemedText type="h3" style={styles.sectionTitle}>Choose a Game</ThemedText>

      <Pressable
        style={[styles.gameCard, { backgroundColor: theme.backgroundDefault }]}
        onPress={() => handleGameSelect("memory")}
      >
        <View style={[styles.gameIcon, { backgroundColor: "#8E44AD20" }]}>
          <Feather name="grid" size={28} color="#8E44AD" />
        </View>
        <View style={styles.gameInfo}>
          <ThemedText type="h4">Memory Match</ThemedText>
          <ThemedText type="caption" secondary>
            Flip cards to find matching pairs. Tests visual memory and pattern recognition.
          </ThemedText>
        </View>
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </Pressable>

      <Pressable
        style={[styles.gameCard, { backgroundColor: theme.backgroundDefault }]}
        onPress={() => handleGameSelect("sequence")}
      >
        <View style={[styles.gameIcon, { backgroundColor: "#3498DB20" }]}>
          <Feather name="layers" size={28} color="#3498DB" />
        </View>
        <View style={styles.gameInfo}>
          <ThemedText type="h4">Sequence Memory</ThemedText>
          <ThemedText type="caption" secondary>
            Remember and repeat the color sequence. Improves working memory.
          </ThemedText>
        </View>
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </Pressable>

      <Pressable
        style={[styles.gameCard, { backgroundColor: theme.backgroundDefault }]}
        onPress={() => handleGameSelect("math")}
      >
        <View style={[styles.gameIcon, { backgroundColor: "#27AE6020" }]}>
          <Feather name="percent" size={28} color="#27AE60" />
        </View>
        <View style={styles.gameInfo}>
          <ThemedText type="h4">Quick Math</ThemedText>
          <ThemedText type="caption" secondary>
            Solve arithmetic problems quickly. Keeps mental calculation skills sharp.
          </ThemedText>
        </View>
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </Pressable>

      <View style={[styles.tipsCard, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>Brain Health Tips</ThemedText>
        {[
          "Play brain games for 10-15 minutes daily",
          "Combine with Lion's Mane and Brahmi supplements",
          "Get quality sleep - your brain consolidates memory during rest",
          "Stay physically active - exercise increases brain blood flow",
          "Learn something new regularly to create new neural pathways",
        ].map((tip, index) => (
          <View key={index} style={styles.tipRow}>
            <Feather name="check-circle" size={16} color={theme.success} />
            <ThemedText type="body" secondary style={{ flex: 1, marginLeft: Spacing.sm }}>
              {tip}
            </ThemedText>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  benefitsCard: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  benefitsContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  gameCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  gameIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  gameInfo: {
    flex: 1,
    marginLeft: Spacing.md,
    marginRight: Spacing.sm,
  },
  tipsCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.lg,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  gameContainer: {
    flex: 1,
    padding: Spacing.lg,
    paddingTop: 60,
  },
  gameHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  resetButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.md,
  },
  memoryCard: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  completionCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    marginTop: Spacing.xl,
  },
  playAgainButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.lg,
  },
  sequenceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.lg,
    padding: Spacing.lg,
  },
  sequenceButton: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.md,
  },
  mathProblem: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.md,
  },
  optionButton: {
    width: 120,
    height: 60,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
});
