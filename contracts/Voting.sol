
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Voting {

    // Candidate information
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }
    event CandidateAdded(
    uint256 candidateId,
    string name
);

event VoteCast(
    address voter,
    uint256 candidateId
);

event VotingStarted();

event VotingEnded();

    // State variables
    Candidate[] public candidates;
    uint256 public candidateCount;

    mapping(address => bool) public hasVoted;

    address public owner;
    bool public votingOpen = false;
    bool public electionEnded = false;

    // Constructor: identifies the administrator
    constructor() {
        owner = msg.sender;
    }

    // Restrict certain functions to the administrator
    modifier onlyOwner() {
        require(
            msg.sender == owner,
            "Only admin can add candidates"
        );
        _;
    }
function startVoting() public onlyOwner {
    require(!electionEnded, "Election has ended");
    require(!votingOpen, "Voting is already open");

    votingOpen = true;
    emit VotingStarted();
}
function endVoting() public onlyOwner {
    require(votingOpen, "Voting is not open");

    votingOpen = false;
    electionEnded = true;
    emit VotingEnded();
}

   
   
   function addCandidate(string memory _name)
    public
    onlyOwner
{
    require(!votingOpen, "Voting has already started");

    candidateCount++;

    candidates.push(
       
        Candidate({
            id: candidateCount, 
            name: _name,
            voteCount: 0
        })
    );
     emit CandidateAdded(candidateCount, _name);
}
    // Cast a vote
    function vote(uint256 _candidateId) public {
        require(votingOpen, "Voting is not open");
        require(
            _candidateId > 0 && _candidateId <= candidateCount,
            "Invalid candidate ID"
        );

        require(
            !hasVoted[msg.sender],
            "You have already voted"
        );

        hasVoted[msg.sender] = true;

        candidates[_candidateId - 1].voteCount++;
        emit VoteCast(msg.sender, _candidateId);
    }

    // Retrieve candidate information
    function getCandidate(uint256 _candidateId)
        public
        view
        returns (uint256, string memory, uint256)
    {
        require(
            _candidateId > 0 && _candidateId <= candidateCount,
            "Invalid candidate ID"
        );

        Candidate memory candidate = candidates[_candidateId - 1];

        return (
            candidate.id,
            candidate.name,
            candidate.voteCount
        );
    }
    function getAllCandidates()
    public
    view
    returns (Candidate[] memory)
{
    return candidates;
}
function getLeadingCandidate()
    public
    view
    returns (uint256, string memory, uint256)
{
    require(candidateCount > 0, "No candidates available");

    uint256 winningIndex = 0;

    for (uint256 i = 1; i < candidates.length; i++) {
        if (candidates[i].voteCount > candidates[winningIndex].voteCount) {
            winningIndex = i;
        }
    }

    Candidate memory winner = candidates[winningIndex];

    return (
        winner.id,
        winner.name,
        winner.voteCount
    );
}
}
