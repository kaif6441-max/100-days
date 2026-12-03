class Solution {
    Boolean dfs(int i,int r,int c,String word,char[][] board){
        if (i == word.length()) {
            return true;
        }
        if(r<0||c<0||r>=board.length||c>=board[0].length||board[r][c]!=word.charAt(i))return false;
        char temp = board[r][c];
        board[r][c] = '#';
        boolean c1=dfs(i+1,r,c+1,word,board);
        boolean c2=dfs(i+1,r,c-1,word,board);
        boolean c3=dfs(i+1,r+1,c,word,board);
        boolean c4=dfs(i+1,r-1,c,word,board);
        board[r][c]=temp;
        return c1|c2|c3|c4;

    }
    public boolean exist(char[][] board, String word) {
        boolean ans=false;
        for(int i=0;i<board.length;i++){
            for(int j=0;j<board[0].length;j++){
                if(dfs(0,i,j,word,board)){
                    return true;
                }
            }
        }
        return false;
    }
}