import {
  Club,
  ClubPosition,
  ComputedRecommendation,
  RecommendationStatus,
  TalentProof,
  User,
} from '../types';

/**
 * Privacy Rule Enforcement:
 * Only the proof owner (student), an Admin, or the Club Head of a club whose
 * required skill tags include the proof's skillTag may view a student's proof files.
 * Other students NEVER have access to another student's talent proofs.
 */
export function canViewerAccessProof(
  viewer: User | null,
  proof: TalentProof,
  clubs: Club[]
): boolean {
  if (!viewer) return false;
  if (viewer.role === 'admin') return true;
  if (viewer.id === proof.userId) return true;
  if (viewer.role === 'club_head' && viewer.managedClubId) {
    const managedClub = clubs.find((c) => c.id === viewer.managedClubId);
    if (!managedClub) return false;
    return managedClub.tags.includes(proof.skillTag);
  }
  return false;
}

/**
 * Dynamic Club Recommendation Scoring Engine
 *
 * Formula (exact implementation of specification):
 * - Interest score = number of matching student skills/interests with club tags (+1 each)
 * - Proof score = +2 points for each VERIFIED proof whose skillTag matches a club tag
 * - Total score = Interest score + Proof score
 * - Normalized percentage = min(100, round((Total score / Max possible score) * 100))
 *   where Max possible score = club.tags.length (all tags matched) + 4 (2 verified proofs baseline)
 */
export function computeClubRecommendation(
  student: User,
  club: Club,
  allProofs: TalentProof[],
  allPositions: ClubPosition[],
  statusMap: Record<string, RecommendationStatus>
): ComputedRecommendation {
  const combinedStudentTags = Array.from(new Set([...student.skills, ...student.interests]));
  const matchingInterests = club.tags.filter((tag) => combinedStudentTags.includes(tag));
  const interestScore = matchingInterests.length;

  const studentProofs = allProofs.filter((p) => p.userId === student.id);
  const allMatchingProofs = studentProofs.filter((p) => club.tags.includes(p.skillTag));
  const verifiedMatchingProofs = allMatchingProofs.filter((p) => p.status === 'verified');
  const proofScore = verifiedMatchingProofs.length * 2;

  const totalScore = interestScore + proofScore;
  const maxPossibleScore = Math.max(1, club.tags.length + 4);
  const matchPercentage = Math.min(100, Math.round((totalScore / maxPossibleScore) * 100));

  const openPositions = allPositions.filter(
    (pos) => pos.clubId === club.id && pos.status === 'open'
  );

  const key = `${student.id}_${club.id}`;
  const status: RecommendationStatus = statusMap[key] || 'recommended';

  const explanationParts: string[] = [];
  if (matchingInterests.length > 0) {
    explanationParts.push(
      `Matches ${matchingInterests.length} ${matchingInterests.length === 1 ? 'skill' : 'skills'} (${matchingInterests.join(', ')})`
    );
  }
  if (verifiedMatchingProofs.length > 0) {
    explanationParts.push(
      `backed by ${verifiedMatchingProofs.length} verified talent ${verifiedMatchingProofs.length === 1 ? 'proof' : 'proofs'} (+${proofScore} pts)`
    );
  } else if (allMatchingProofs.length > 0) {
    explanationParts.push(
      `${allMatchingProofs.length} matching ${allMatchingProofs.length === 1 ? 'proof is' : 'proofs are'} awaiting admin verification`
    );
  } else if (matchingInterests.length > 0) {
    explanationParts.push('upload a verified proof in these skills to boost your match score');
  } else {
    explanationParts.push('add overlapping skills or verified proofs to qualify for this club');
  }

  return {
    studentId: student.id,
    clubId: club.id,
    club,
    interestScore,
    proofScore,
    totalScore,
    maxPossibleScore,
    matchPercentage,
    matchingInterests,
    verifiedMatchingProofs,
    allMatchingProofs,
    openPositions,
    status,
    explanation: explanationParts.join(' — ') + '.',
  };
}

export function getStudentRecommendations(
  student: User,
  clubs: Club[],
  allProofs: TalentProof[],
  allPositions: ClubPosition[],
  statusMap: Record<string, RecommendationStatus>
): ComputedRecommendation[] {
  return clubs
    .map((club) => computeClubRecommendation(student, club, allProofs, allPositions, statusMap))
    .sort((a, b) => {
      if (b.matchPercentage !== a.matchPercentage) return b.matchPercentage - a.matchPercentage;
      if (b.verifiedMatchingProofs.length !== a.verifiedMatchingProofs.length) {
        return b.verifiedMatchingProofs.length - a.verifiedMatchingProofs.length;
      }
      return b.openPositions.length - a.openPositions.length;
    });
}

export interface RecommendedStudentEntry {
  student: User;
  recommendation: ComputedRecommendation;
}

export function getClubRecommendedStudents(
  club: Club,
  users: User[],
  allProofs: TalentProof[],
  allPositions: ClubPosition[],
  statusMap: Record<string, RecommendationStatus>
): RecommendedStudentEntry[] {
  const students = users.filter((u) => u.role === 'student');
  return students
    .map((student) => ({
      student,
      recommendation: computeClubRecommendation(student, club, allProofs, allPositions, statusMap),
    }))
    .filter((entry) => entry.recommendation.totalScore > 0)
    .sort((a, b) => b.recommendation.matchPercentage - a.recommendation.matchPercentage);
}
